from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.signals import post_save
from django.dispatch import receiver

# 1. IDENTITY & ACCESS
class User(AbstractUser):
    is_customer = models.BooleanField(default=True)
    phone_number = models.CharField(max_length=15, blank=True)
    
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='store_user_set',
        blank=True,
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='store_user_permissions_set',
        blank=True,
        verbose_name='user permissions',
    )

# 2. LOYALTY SYSTEM
class Profile(models.Model):
    TIER_CHOICES = (
        ('Bronze', 'Bronze Member'),
        ('Silver', 'Silver Member'),
        ('Gold', 'Gold Member'),
    )
    
    
    user = models.OneToOneField('User', on_delete=models.CASCADE, related_name='profile')
    points = models.PositiveIntegerField(default=0)
    tier = models.CharField(max_length=10, choices=TIER_CHOICES, default='Bronze')

    def __str__(self):
        return f"{self.user.username} - {self.tier}"

    def update_tier(self):
        if self.points >= 2000:
            self.tier = 'Gold'
        elif self.points >= 500:
            self.tier = 'Silver'
        else:
            self.tier = 'Bronze'
        self.save()

# 3. PRODUCT CATALOG
class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    def __str__(self): return self.name

class Product(models.Model):
    category = models.ForeignKey(Category, related_name='products', on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    description = models.TextField()
    ingredients = models.TextField(help_text="Key ingredients list")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.name

class ProductSKU(models.Model):
    product = models.ForeignKey(Product, related_name='skus', on_delete=models.CASCADE)
    sku_code = models.CharField(max_length=20, unique=True)
    variant_name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock_quantity = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    def __str__(self): return f"{self.product.name} - {self.variant_name}"

# 4. PROMOTIONS
class Voucher(models.Model):
    code = models.CharField(max_length=20, unique=True)
    discount_percent = models.PositiveIntegerField()
    active = models.BooleanField(default=True)
    def __str__(self): return self.code

# 5. CART & ORDERS
class Cart(models.Model):
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE)
    session_id = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name='items', on_delete=models.CASCADE)
    sku = models.ForeignKey(ProductSKU, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

class Order(models.Model):
    STATUS_CHOICES = (('pending', 'Pending'), ('paid', 'Paid'), ('shipped', 'Shipped'))
    
    user = models.ForeignKey(User, on_delete=models.PROTECT)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    voucher_used = models.ForeignKey(Voucher, null=True, blank=True, on_delete=models.SET_NULL)

    def save(self, *args, **kwargs):
        # Logic: Award points ONLY when status switches to 'paid'
        if self.pk:
            old_status = Order.objects.get(pk=self.pk).status
            if old_status != 'paid' and self.status == 'paid':
                profile = self.user.profile
                profile.points += int(self.total_amount)
                profile.update_tier()
        elif self.status == 'paid': # For new orders already marked paid
            profile = self.user.profile
            profile.points += int(self.total_amount)
            profile.update_tier()
            
        super().save(*args, **kwargs)

class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    sku = models.ForeignKey(ProductSKU, on_delete=models.PROTECT)
    price_at_purchase = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField()

class Newsletter(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)

# 6. AUTOMATION SIGNALS
@receiver(post_save, sender=User)
def manage_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)
    instance.profile.save()