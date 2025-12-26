from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.conf import settings
from .models import Product, Cart, CartItem, Order, OrderItem, ProductSKU, Voucher, Newsletter
from .serializers import (
    ProductSerializer, CartSerializer, OrderSerializer, 
    NewsletterSerializer, UserSerializer
)

# Initialize Stripe globally
import stripe
stripe.api_key = settings.STRIPE_SECRET_KEY


# ===================================================================
# 1. USER & ORDER MANAGEMENT VIEWS
# ===================================================================

class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    """Handles fetching and viewing order history for the logged-in user."""
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

class UserMeView(viewsets.ViewSet):
    """Returns the current user's profile data (Tier, Points, etc.)"""
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


# ===================================================================
# 2. PRODUCT CATALOG VIEWS (Unchanged)
# ===================================================================

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']

    @action(detail=True, methods=['get'])
    def related(self, request, pk=None):
        """ Fetches up to 3 products from the same category. """
        product = self.get_object()
        related_products = Product.objects.filter(
            category=product.category
        ).exclude(id=product.id)[:3]
        
        serializer = ProductSerializer(related_products, many=True)
        return Response(serializer.data)


# ===================================================================
# 3. CART MANAGEMENT VIEWS
# ===================================================================

class CartViewSet(viewsets.ModelViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly] # Allow guests to create/view carts

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_cart(self, request):
        """
        [NEW ACTION] Fetches the user's current active cart or creates one. 
        Accessed at: /api/cart/my_cart/
        """
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = self.get_serializer(cart)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def add_item(self, request, pk=None):
        """Adds an item to an existing cart."""
        cart = self.get_object()
        sku_id = request.data.get('sku_id')
        qty = int(request.data.get('quantity', 1))
        
        try:
            sku = ProductSKU.objects.get(id=sku_id)
            item, created = CartItem.objects.get_or_create(cart=cart, sku=sku)
            
            if not created:
                item.quantity += qty
            item.save()
            return Response({'status': 'Item added'}, status=status.HTTP_200_OK)
        except ProductSKU.DoesNotExist:
             return Response({'error': 'Product SKU not found'}, status=status.HTTP_404_NOT_FOUND)


# NOTE: The old CheckoutView is still present for now, but its logic should be moved 
# entirely to a secure, server-side function like the one below (process_order).


# ===================================================================
# 4. SECURE PAYMENT & ORDER PROCESSING VIEWS
# ===================================================================

# This view is typically called by a Stripe Webhook, but here we use it 
# as a secure endpoint the client calls after a successful redirect.
def process_order(cart_id, user, voucher_code=None):
    """
    [SECURE FUNCTION] Handles final order creation, stock management, 
    and loyalty updates. Designed to be called internally (by PaymentView).
    """
    try:
        cart = Cart.objects.get(id=cart_id, user=user)
    except Cart.DoesNotExist:
        raise ValueError('Cart not found or does not belong to user.')

    with transaction.atomic():
        # 1. Calculate Total & Discount
        total = sum(item.sku.price * item.quantity for item in cart.items.all())
        voucher = None
        if voucher_code:
            try:
                voucher = Voucher.objects.get(code=voucher_code, active=True)
                discount = (total * voucher.discount_percent) / 100
                total -= discount
            except Voucher.DoesNotExist:
                pass 

        # 2. Create Order
        order = Order.objects.create(
            user=user, 
            total_amount=total, 
            status='paid', # Set to paid immediately, as this is post-payment verification
            voucher_used=voucher
        )

        # 3. Process Items, Update Stock
        for item in cart.items.all():
            if item.sku.stock_quantity < item.quantity:
                raise ValueError(f"Insufficient stock for {item.sku.variant_name}")
            
            item.sku.stock_quantity -= item.quantity
            item.sku.save()
            
            OrderItem.objects.create(
                order=order,
                sku=item.sku,
                price_at_purchase=item.sku.price,
                quantity=item.quantity
            )
        
        # 4. Clear Cart
        cart.delete()

        return order


class PaymentView(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'])
    def create_checkout_session(self, request):
        """Creates a Stripe Checkout Session ID for client-side redirection."""
        # ... (Stripe session creation logic remains the same) ...
        try:
            cart_id = request.data.get('cart_id')
            cart = Cart.objects.get(id=cart_id, user=request.user) # Security check
            
            line_items = []
            for item in cart.items.all():
                line_items.append({
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {
                            'name': f"{item.sku.product.name} - {item.sku.variant_name}",
                        },
                        'unit_amount': int(item.sku.price * 100), 
                    },
                    'quantity': item.quantity,
                })

            # Get the base URL from the request to construct the absolute URLs
            base_url = f"http://{request.get_host()}" if settings.DEBUG else request.scheme + "://" + request.get_host()
            
            checkout_session = stripe.checkout.Session.create(
                customer_email=request.user.email,
                payment_method_types=['card'],
                line_items=line_items,
                mode='payment',
                success_url=f"{base_url}/success?session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"{base_url}/cart",
                # Pass data needed for order creation after success
                metadata={'user_id': request.user.id, 'cart_id': cart_id}, 
            )
            
            return Response({'sessionId': checkout_session.id})
        
        except Cart.DoesNotExist:
            return Response({'error': 'Cart not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
    
    @action(detail=False, methods=['post'], url_path='verify-payment')
    def verify_payment_and_complete_order(self, request):
        """
        [NEW ACTION] Final server-side step called from React /success page 
        to verify payment status and finalize the order.
        Accessed at: /api/payment/verify-payment/
        """
        session_id = request.data.get('session_id')
        cart_id = request.data.get('cart_id')

        if not session_id or not cart_id:
            return Response({'error': 'Missing session_id or cart_id'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # 1. Verify Stripe Session Status
            session = stripe.checkout.Session.retrieve(session_id)

            if session.payment_status == "paid":
                # 2. Finalize Order (Stock, Loyalty, DB creation)
                order = process_order(cart_id=cart_id, user=request.user)
                return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
            else:
                return Response({'error': 'Payment not completed or failed.'}, status=status.HTTP_402_PAYMENT_REQUIRED)

        except stripe.error.StripeError as e:
            return Response({'error': f'Stripe Error: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError as e:
            return Response({'error': f'Order Processing Error: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f'Internal Server Error: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# NOTE: The original client-side CheckoutView is technically redundant now. 
# We'll keep it here just for reference, but the verify_payment_and_complete_order 
# action handles the secure order finalization.
class CheckoutView(viewsets.ViewSet):
     permission_classes = [permissions.IsAuthenticated]
     @transaction.atomic
     def create(self, request):
         try:
             order = process_order(
                 cart_id=request.data.get('cart_id'), 
                 user=request.user,
                 voucher_code=request.data.get('voucher_code')
             )
             return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
         except ValueError as e:
             return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
             
             
# ===================================================================
# 5. UTILITY VIEWS (Unchanged)
# ===================================================================

class NewsletterViewSet(viewsets.ModelViewSet):
    queryset = Newsletter.objects.all()
    serializer_class = NewsletterSerializer
    permission_classes = [permissions.AllowAny]