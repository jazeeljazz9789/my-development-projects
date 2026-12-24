import '../core/network/api_client.dart';
import '../core/network/api_exception.dart';
import 'secure_storage_service.dart';

class AuthService {
  final ApiClient _apiClient;
  final SecureStorageService _storageService = SecureStorageService();

  AuthService(this._apiClient);

  Future<Map<String, dynamic>> login(
      String phoneOrEmail, String password) async {
    final trimmedIdentifier = phoneOrEmail.trim();
    final body = {
      'password': password,
    };

    if (trimmedIdentifier.contains('@')) {
      body['email'] = trimmedIdentifier.toLowerCase();
    } else {
      body['phone'] = trimmedIdentifier;
    }

    final response = await _apiClient.post('/auth/login', body: body);

    if (response != null && response['token'] != null) {
      await _storageService.saveToken(response['token']);
      _apiClient.setAuthToken(response['token']);

      final user = response['user'];
      if (user != null) {
        await _storageService.saveUser(
          id: user['id'],
          role: user['role'],
          name: user['name'],
          email: user['email'],
          phone: user['phone'],
          location: user['location']?.toString(),
        );
      }
      return response;
    }

    throw Exception('Invalid response format');
  }

  Future<Map<String, dynamic>> register({
    required String name,
    required String phone,
    required String email,
    required String password,
    required String role,
    String? categoryId,
    String? businessName,
  }) async {
    final body = {
      'name': name.trim(),
      'phone': phone.trim(),
      'email': email.trim().toLowerCase(),
      'password': password,
      'role': role,
      if (categoryId != null && categoryId.isNotEmpty) 'categoryId': categoryId,
      if (businessName != null && businessName.isNotEmpty)
        'businessName': businessName,
    };

    final response = await _apiClient.post('/auth/register', body: body);

    if (response != null && response['token'] != null) {
      await _storageService.saveToken(response['token']);
      _apiClient.setAuthToken(response['token']);

      final user = response['user'];
      if (user != null) {
        await _storageService.saveUser(
          id: user['id'],
          role: user['role'],
          name: user['name'],
          email: user['email'],
          phone: user['phone'],
          location: user['location']?.toString(),
        );
      }
      return response;
    }

    throw Exception('Invalid response format');
  }

  Future<void> logout() async {
    await _storageService.clearAll();
    _apiClient.setAuthToken('');
  }

  Future<Map<String, String?>?> restoreSession() async {
    final token = await _storageService.getToken();
    if (token != null && token.isNotEmpty) {
      _apiClient.setAuthToken(token);
      try {
        // Optionally verify token with backend
        final response = await _apiClient.get('/auth/me');
        if (response != null && response['user'] != null) {
          final user = response['user'];
          await _storageService.saveUser(
            id: user['id'],
            role: user['role'],
            name: user['name'],
            email: user['email'],
            phone: user['phone'],
            location: user['location']?.toString(),
          );
          return await _storageService.getUser();
        }
      } catch (e) {
        if (e is ApiException && e.statusCode == 401) {
          // Token is definitively invalid or expired
          await logout();
          return null;
        }
        // On network glitch, offline mode, or temporary server hiccup,
        // fallback to stored user details so user is not logged out
        final cachedUser = await _storageService.getUser();
        if (cachedUser['id'] != null) {
          return cachedUser;
        }
        return null;
      }
    }
    return null;
  }
}
