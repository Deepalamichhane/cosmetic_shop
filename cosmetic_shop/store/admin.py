from django.contrib import admin
from .models import User, Category, Product, ProductSKU, Voucher, Order, OrderItem, Newsletter

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug') 
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Newsletter)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ('email', 'subscribed_at')
    search_fields = ('email',)

# Register the remaining models
admin.site.register(User)
admin.site.register(Product)
admin.site.register(ProductSKU)
admin.site.register(Voucher)
admin.site.register(Order)
admin.site.register(OrderItem)