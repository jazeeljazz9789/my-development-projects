import 'package:flutter/foundation.dart' show kIsWeb, kReleaseMode;

class ApiConfig {
  static String get baseUrl {
    const String envApiUrl = String.fromEnvironment('API_BASE_URL');

    if (envApiUrl.isNotEmpty) {
      if (kReleaseMode && !envApiUrl.startsWith('https://')) {
        throw Exception('Production API_BASE_URL must use HTTPS.');
      }
      return envApiUrl;
    }

    if (kReleaseMode) {
      throw Exception(
          'API_BASE_URL is missing. Production builds require an HTTPS API_BASE_URL. Use --dart-define=API_BASE_URL=https://...');
    }

    if (kIsWeb) {
      // Flutter web runs in the browser — use 127.0.0.1 directly to avoid localhost resolution issues
      return 'http://127.0.0.1:3000/api';
    }
    // Default Android emulator host alias in debug mode.
    // For physical devices on LAN, pass --dart-define=API_BASE_URL=http://<YOUR_LAN_IP>:3000/api
    return 'http://10.0.2.2:3000/api';
  }

  static const int connectTimeout = 15000;
  static const int receiveTimeout = 15000;
}
