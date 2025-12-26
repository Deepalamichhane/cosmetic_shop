from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Category, Product, ProductSKU, Order, OrderItem, Cart, CartItem, Newsletter

User = get_user_model()

# --- Identity ---
class UserSerializer(serializers.ModelSerializer):
    tier = serializers.CharField(source='profile.tier', read_only=True)
    points = serializers.IntegerField(source='profile.points', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'tier', 'points']

# --- Catalog ---
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class ProductSKUSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSKU
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    skus = ProductSKUSerializer(many=True, read_only=True)
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Product
        fields = ['id', 'name', 'description', 'category', 'category_name', 'skus']

# --- Cart ---
class CartItemSerializer(serializers.ModelSerializer):
    sku_details = ProductSKUSerializer(source='sku', read_only=True)
    
    class Meta:
        model = CartItem
        fields = ['id', 'sku', 'sku_details', 'quantity']

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Cart
        fields = ['id', 'user', 'items', 'created_at']

# --- Orders ---
class OrderItemSerializer(serializers.ModelSerializer):
    # This allows the dashboard to show the product name/image in the order history
    sku_name = serializers.ReadOnlyField(source='sku.variant_name')
    sku_image = serializers.ImageField(source='sku.image', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'sku', 'sku_name', 'sku_image', 'price_at_purchase', 'quantity']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    # This calls the 'points_earned' method you wrote in models.py
    points_earned = serializers.ReadOnlyField()

    class Meta:
        model = Order
        fields = ['id', 'total_amount', 'status', 'created_at', 'points_earned', 'items']

# --- Utilities ---
class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Newsletter
        fields = ['email']