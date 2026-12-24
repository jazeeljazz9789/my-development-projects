import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/config/app_config.dart';

class OtpService {
  Future<bool> sendOtp(String phone) async {
    try {
      final response = await http.post(
        Uri.parse('${AppConfig.apiBaseUrl}/api/otp/send-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'phone': phone}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['success'] == true;
      } else {
        final data = jsonDecode(response.body);
        if (data['message'] != null) {
          throw Exception(data['message']);
        }
      }
      return false;
    } catch (e) {
      if (e.toString().contains('Exception:')) {
        rethrow;
      }
      throw Exception(
          'Unable to send verification code. Please check your internet connection and try again.');
    }
  }

  Future<bool> verifyOtp(String phone, String code) async {
    try {
      final response = await http.post(
        Uri.parse('${AppConfig.apiBaseUrl}/api/otp/verify-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'phone': phone,
          'code': code,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['success'] == true && data['verified'] == true;
      } else {
        final data = jsonDecode(response.body);
        if (data['message'] != null) {
          throw Exception(data['message']);
        }
      }
      return false;
    } catch (e) {
      if (e.toString().contains('Exception:')) {
        rethrow;
      }
      throw Exception(
          'Unable to verify code. Please check your internet connection and try again.');
    }
  }
}
