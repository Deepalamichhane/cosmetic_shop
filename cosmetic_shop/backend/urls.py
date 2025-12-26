# backend/urls.py

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # 1. Django Admin Panel
    path('admin/', admin.site.urls),
    
    # 2. Your App's API Endpoints
    path('api/', include('store.urls')),

    # 3. Allauth Base URLs (CRITICAL FIX)
    # This MUST be present for Djoser's social auth to fully function.
    path('accounts/', include('allauth.urls')), 
    
    # 4. Djoser/JWT/Social Authentication Endpoints
    path('auth/', include('djoser.urls')),
    path('auth/', include('djoser.urls.jwt')),

    # 🚨 CRITICAL FIX: Use the specific Djoser social token endpoint directly
    path('auth/', include('djoser.social.urls')),


]

# 5. Media Serving
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)