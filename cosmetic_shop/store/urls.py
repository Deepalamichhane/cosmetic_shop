from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet, CartViewSet, CheckoutView, 
    NewsletterViewSet, OrderViewSet, UserMeView,
    PaymentView # Make sure to import the new PaymentView
)

# Initialize the Router
router = DefaultRouter()

# Register ViewSets with the Router
router.register(r'products', ProductViewSet)
router.register(r'cart', CartViewSet)
router.register(r'orders', OrderViewSet, basename='order')         # Order History (Protected)
router.register(r'payment', PaymentView, basename='payment')       # Stripe Checkout Session (New)
router.register(r'newsletter', NewsletterViewSet)

urlpatterns = [
    # 1. Router URLs (includes all registered ViewSets: Products, Cart, Orders, Payment)
    path('', include(router.urls)),
    
    # 2. Custom URLs (for ViewSets not registered in the router, or specific actions)
    path('me/', UserMeView.as_view({'get': 'list'}), name='user-me'), # User Profile/Loyalty Data
    
    # NOTE: The PaymentView action for creating a session is now available at:
    # /api/payment/create_checkout_session/
    
    # The original CheckoutView (used after successful payment verification)
    path('checkout/', CheckoutView.as_view({'post': 'create'}), name='checkout'),
]