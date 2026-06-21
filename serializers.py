from rest_framework import serializers
from .models import Register, ContactMessage
import re
from django.contrib.auth.hashers import check_password

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Register
        fields = ['name', 'email', 'mobile', 'password']

    def validate_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError("Password must be at least 8 characters.")
        if not re.search(r'[A-Za-z]', value):
            raise serializers.ValidationError("Password must contain a letter.")
        if not re.search(r'\d', value):
            raise serializers.ValidationError("Password must contain a number.")
        if not re.search(r'[^A-Za-z0-9]', value):
            raise serializers.ValidationError("Password must contain a special character.")
        return value

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        try:
            user = Register.objects.get(email=email)
        except Register.DoesNotExist:
            raise serializers.ValidationError({'email': 'No account found with this email.'})

        # NOTE: Passwords appear to be stored as plain text in Register.
        # If later hashed, switch to check_password.
        if user.password != password and not check_password(password, user.password):
            raise serializers.ValidationError({'password': 'Invalid password.'})

        attrs['user'] = user
        return attrs


class ContactMessageSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(write_only=True)

    class Meta:
        model = ContactMessage
        fields = ['id', 'user_email', 'message', 'created_at']
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        email = validated_data.pop('user_email')
        user = Register.objects.get(email=email)
        return ContactMessage.objects.create(user=user, **validated_data)