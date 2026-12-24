from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from core.views import HealthView, RegisterView, MeView, DashboardView, DemoLoginView, PublicContactView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", HealthView.as_view(), name="health"),
    path("api/public/contact/", PublicContactView.as_view(), name="public-contact"),
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    path("api/auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", MeView.as_view(), name="me"),
    path("api/demo/login/", DemoLoginView.as_view(), name="demo-login"),
    path("api/dashboard/", DashboardView.as_view(), name="dashboard"),
    path("api/", include("core.urls")),
]
