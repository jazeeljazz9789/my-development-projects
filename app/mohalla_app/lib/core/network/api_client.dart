import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'api_exception.dart';
import 'package:flutter/foundation.dart';

class ApiClient {
  String? _authToken; // In a real app, load this from secure storage
  void Function()? onUnauthenticated;

  void setAuthToken(String token) {
    _authToken = token;
  }

  Map<String, String> _getHeaders() {
    final headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (_authToken != null) {
      headers['Authorization'] = 'Bearer $_authToken';
    }
    return headers;
  }

  Future<dynamic> get(String endpoint) async {
    final url = '${ApiConfig.baseUrl}$endpoint';
    debugPrint('[MOHALLA API] GET $url');
    return _request(
      () => http.get(Uri.parse(url), headers: _getHeaders()),
      endpoint: endpoint,
    );
  }

  Future<dynamic> post(String endpoint, {Map<String, dynamic>? body}) async {
    final url = '${ApiConfig.baseUrl}$endpoint';
    debugPrint('[MOHALLA API] POST $url');
    return _request(
      () => http.post(
        Uri.parse(url),
        headers: _getHeaders(),
        body: body != null ? jsonEncode(body) : null,
      ),
      endpoint: endpoint,
    );
  }

  Future<dynamic> put(String endpoint, {Map<String, dynamic>? body}) async {
    final url = '${ApiConfig.baseUrl}$endpoint';
    debugPrint('[MOHALLA API] PUT $url');
    return _request(
      () => http.put(
        Uri.parse(url),
        headers: _getHeaders(),
        body: body != null ? jsonEncode(body) : null,
      ),
      endpoint: endpoint,
    );
  }

  Future<dynamic> patch(String endpoint, {Map<String, dynamic>? body}) async {
    final url = '${ApiConfig.baseUrl}$endpoint';
    debugPrint('[MOHALLA API] PATCH $url');
    return _request(
      () => http.patch(
        Uri.parse(url),
        headers: _getHeaders(),
        body: body != null ? jsonEncode(body) : null,
      ),
      endpoint: endpoint,
    );
  }

  Future<dynamic> delete(String endpoint) async {
    final url = '${ApiConfig.baseUrl}$endpoint';
    debugPrint('[MOHALLA API] DELETE $url');
    return _request(
      () => http.delete(Uri.parse(url), headers: _getHeaders()),
      endpoint: endpoint,
    );
  }

  Future<dynamic> _request(
    Future<http.Response> Function() requestFunc, {
    required String endpoint,
  }) async {
    try {
      final response = await requestFunc()
          .timeout(const Duration(milliseconds: ApiConfig.connectTimeout));
      return _processResponse(response, endpoint: endpoint);
    } on http.ClientException catch (e) {
      debugPrint('[MOHALLA API] ClientException: $e');
      throw ApiException(
          'Unable to connect. Please check your internet connection and try again.');
    } catch (e) {
      debugPrint('[MOHALLA API] Unexpected exception: $e');
      if (e is ApiException) rethrow;
      throw ApiException('An unexpected error occurred. Please try again.');
    }
  }

  dynamic _processResponse(http.Response response, {required String endpoint}) {
    dynamic jsonResponse;
    try {
      jsonResponse = jsonDecode(response.body);
    } catch (e) {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        return null; // Empty body on success is fine
      }
      throw ApiException('Invalid response from server.',
          statusCode: response.statusCode);
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (jsonResponse is Map<String, dynamic> &&
          jsonResponse.containsKey('success') &&
          jsonResponse['success'] == true) {
        return jsonResponse['data'];
      }
      return jsonResponse;
    } else {
      String message = 'An error occurred';
      String code = 'ERROR';
      if (jsonResponse is Map<String, dynamic>) {
        message = jsonResponse['message'] ?? message;
        code = jsonResponse['code'] ?? code;
      }

      final isAuthCredentialAttempt =
          endpoint == '/auth/login' || endpoint == '/auth/register';

      if (response.statusCode == 401 && !isAuthCredentialAttempt) {
        message = 'Session expired or unauthenticated. Please log in again.';
        onUnauthenticated?.call();
      } else if (response.statusCode == 403) {
        message = 'You don\'t have permission to access this area.';
      }

      throw ApiException(message, code: code, statusCode: response.statusCode);
    }
  }
}

// Global instance for simple DI
final apiClient = ApiClient();
