from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer, LoginSerializer, ContactMessageSerializer
from rest_framework.permissions import AllowAny
from django.views.decorators.csrf import csrf_exempt
from django.http import StreamingHttpResponse, HttpResponse
from pathlib import Path
import sys
import os
from django.conf import settings

# Ensure the sibling project `drowsy_site` is importable
_BACKEND_DIR = Path(settings.BASE_DIR).resolve()  # .../drowsiness_project/backend
_MONO_ROOT = _BACKEND_DIR.parent  # .../drowsiness_project
_DROWSY_SITE = _MONO_ROOT / 'drowsy_site'
for _p in (str(_MONO_ROOT), str(_DROWSY_SITE)):
    if _p not in sys.path:
        sys.path.append(_p)

# Lazy import path to the detection generator
try:
    # Important: import via package 'drowsy_detector' (outer folder is already on sys.path)
    from drowsy_detector.detection import start_detection as generate_detection_stream
except Exception as _import_exc:
    generate_detection_stream = None
    _DETECTION_IMPORT_ERROR = _import_exc

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def signup(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        return Response({
            'message': 'Login successful',
            'name': user.name,
            'email': user.email
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def send_message(request):
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        msg = serializer.save()
        return Response({'id': msg.id, 'created_at': msg.created_at}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def get_contact_messages(request):
    """Fetch all contact messages for admin dashboard"""
    from .models import ContactMessage
    messages = ContactMessage.objects.select_related('user').order_by('-created_at')
    
    message_data = []
    for msg in messages:
        message_data.append({
            'id': msg.id,
            'user_name': msg.user.name,
            'user_email': msg.user.email,
            'message': msg.message,
            'created_at': msg.created_at.isoformat(),
        })
    
    return Response({'messages': message_data}, status=status.HTTP_200_OK)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def detect_stream(request):
    """HTTP multipart MJPEG stream sourced from OpenCV via detection.py.

    Returns a browser-renderable stream so simply visiting the URL starts the camera
    and shows frames. This wraps the generator `start_detection()`.
    """
    if generate_detection_stream is None:
        return HttpResponse(f'Detection module not available on server. {_DETECTION_IMPORT_ERROR}', status=500)

    try:
        return StreamingHttpResponse(
            generate_detection_stream(),
            content_type='multipart/x-mixed-replace; boundary=frame'
        )
    except Exception as exc:
        return HttpResponse(f'Failed to start detection: {exc}', status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def admin_login(request):
    from django.http import JsonResponse
    return JsonResponse({"message": "Admin login working"})


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def admin_logout(request):
    from django.http import JsonResponse
    return JsonResponse({"message": "Admin logout working"})


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def admin_signup(request):
    from django.http import JsonResponse
    return JsonResponse({"message": "Admin signup working"})


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def user_logout(request):
    from django.http import JsonResponse
    return JsonResponse({"message": "User logout working"})


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([])
def active_users_count(request):
    from django.http import JsonResponse
    return JsonResponse({"count": 0})


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
@authentication_classes([])
def user_heartbeat(request):
    from django.http import JsonResponse
    return JsonResponse({"message": "Heartbeat received"})
