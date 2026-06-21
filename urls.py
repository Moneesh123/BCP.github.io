from django.urls import path
from .views import signup, login, send_message, detect_stream, admin_login, admin_logout, user_logout, active_users_count, user_heartbeat, admin_signup, get_contact_messages

urlpatterns = [
    path('signup/', signup, name='signup'),
    path('login/', login, name='login'),
    path('contact-message/', send_message, name='contact-message'),
    path('contact-messages/', get_contact_messages, name='get-contact-messages'),
    path('detect/', detect_stream, name='detect-stream'),
    path('admin-login/', admin_login, name='admin-login'),
    path('admin-logout/', admin_logout, name='admin-logout'),
    path('admin-signup/', admin_signup, name='admin-signup'),
    path('user-logout/', user_logout, name='user-logout'),
    path('active-users/', active_users_count, name='active-users'),
    path('user-heartbeat/', user_heartbeat, name='user-heartbeat'),
]