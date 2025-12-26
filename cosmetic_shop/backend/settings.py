# Django settings for backend project.

from pathlib import Path
import os 
from datetime import timedelta # Ensure this is used

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


# ===================================================================
# CORE SECURITY & APPLICATION SETTINGS
# ===================================================================

# QUICK-START DEVELOPMENT SETTINGS
SECRET_KEY = 'django-insecure-ulxg1!uodc*qaoylc)^d^_xd$u3xj)p1%_cbvzd3ksqb#))%bm'
DEBUG = True
ALLOWED_HOSTS = []

# ===================================================================
# 1. APPLICATION DEFINITION (Adding needed dependencies)
# ===================================================================

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third-Party Apps
    'rest_framework',
    'corsheaders',
    'djoser', 
    'rest_framework_simplejwt', 

    # Social Auth Dependencies (Necessary for Google/Facebook login)
    'django.contrib.sites',
    'allauth',
    'allauth.account',
    'allauth.socialaccount',
    'allauth.socialaccount.providers.google', 
    'allauth.socialaccount.providers.facebook', 

    
    
    # Local Apps
    'store',
]

SITE_ID = 1 # Required by django-allauth

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    
    'allauth.account.middleware.AccountMiddleware', # Required by django-allauth
]

ROOT_URLCONF = 'backend.urls'

# ... (TEMPLATES, WSGI_APPLICATION, DATABASES sections remain unchanged) ...


# -------------------------------------------------------------
# DJANGO-ALLAUTH & DJOSER BACKENDS (CRITICAL FIX)
# -------------------------------------------------------------
AUTHENTICATION_BACKENDS = [
    # Required for the Django Admin Panel and standard login
    'django.contrib.auth.backends.ModelBackend',
    # Required for django-allauth social login functionality
    'allauth.account.auth_backends.AuthenticationBackend',
]


# ===================================================================
# 2. REST FRAMEWORK & AUTHENTICATION (JWT Setup)
# ===================================================================

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.AllowAny', 
    )
}

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [], # Add project-level template dirs here if needed
        'APP_DIRS': True, # This tells Django to look inside each app's 'templates' folder
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                'allauth.account.context_processors.account',
                'allauth.socialaccount.context_processors.socialaccount',
            ],
        },
    },
]


# ===================================================================
# DATABASE CONFIGURATION
# ===================================================================

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(days=5),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=15),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',
}

# DJOSER (User endpoints for Register/Login/Social)
DJOSER = {
    'USER_ID_FIELD': 'id',
    'USER_CREATE_PASSWORD_RETYPE': True,
    'PASSWORD_RESET_CONFIRM_RETYPE': True,
    
    # -------------------------------------------------------------
    # SOCIAL AUTH SETTINGS (CRITICAL ADDITIONS)
    # -------------------------------------------------------------
    'SOCIAL_AUTH_ALLOWED_REDIRECTS': ['http://localhost:5173/social-auth'], # Your React redirect URL
    
    # THIS IS THE CRITICAL SETTING that tells Djoser to enable the 
    # djoser.urls.social endpoints and use the listed providers.
    'SOCIAL_AUTH_PROVIDERS': {
        'google': 'allauth.socialaccount.providers.google',
        'facebook': 'allauth.socialaccount.providers.facebook',
    },
    
    'SERIALIZERS': {
        'user_create': 'store.serializers.UserSerializer',
        'current_user': 'store.serializers.UserSerializer', 
    }
}


# ===================================================================
# 3. CUSTOM USER MODEL & CORS
# ===================================================================

AUTH_USER_MODEL = 'store.User'

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


# ===================================================================
# 4. PAYMENT GATEWAY (Stripe)
# ===================================================================

STRIPE_PUBLISHABLE_KEY = 'pk_test_************************'
STRIPE_SECRET_KEY = 'sk_test_************************' 


# ===================================================================
# 5. MEDIA & STATIC FILES
# ===================================================================

STATIC_URL = 'static/'
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# ... (Internationalization, Password Validators sections remain unchanged) ...