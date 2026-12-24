import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  static const _storage = FlutterSecureStorage();

  static const _keyToken = 'auth_token';
  static const _keyUserId = 'auth_user_id';
  static const _keyUserRole = 'auth_user_role';
  static const _keyUserName = 'auth_user_name';
  static const _keyUserEmail = 'auth_user_email';
  static const _keyUserPhone = 'auth_user_phone';
  static const _keyUserLocation = 'auth_user_location';

  Future<void> saveToken(String token) async {
    await _storage.write(key: _keyToken, value: token);
  }

  Future<String?> getToken() async {
    return await _storage.read(key: _keyToken);
  }

  Future<void> saveUser({
    required String id,
    required String role,
    String? name,
    String? email,
    String? phone,
    String? location,
  }) async {
    await _storage.write(key: _keyUserId, value: id);
    await _storage.write(key: _keyUserRole, value: role);
    if (name != null) await _storage.write(key: _keyUserName, value: name);
    if (email != null) await _storage.write(key: _keyUserEmail, value: email);
    if (phone != null) await _storage.write(key: _keyUserPhone, value: phone);
    if (location != null) {
      await _storage.write(key: _keyUserLocation, value: location);
    }
  }

  Future<Map<String, String?>> getUser() async {
    final id = await _storage.read(key: _keyUserId);
    final role = await _storage.read(key: _keyUserRole);
    final name = await _storage.read(key: _keyUserName);
    final email = await _storage.read(key: _keyUserEmail);
    final phone = await _storage.read(key: _keyUserPhone);
    final location = await _storage.read(key: _keyUserLocation);
    return {
      'id': id,
      'role': role,
      'name': name,
      'email': email,
      'phone': phone,
      'location': location,
    };
  }

  Future<void> clearAll() async {
    await _storage.delete(key: _keyToken);
    await _storage.delete(key: _keyUserId);
    await _storage.delete(key: _keyUserRole);
    await _storage.delete(key: _keyUserName);
    await _storage.delete(key: _keyUserEmail);
    await _storage.delete(key: _keyUserPhone);
    await _storage.delete(key: _keyUserLocation);
    try {
      await _storage.deleteAll();
    } catch (_) {}
  }
}
