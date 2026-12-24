import '../network/api_config.dart';

class AppConfig {
  static const bool isProduction =
      bool.fromEnvironment('dart.vm.product'); // Or however it was used

  static String get apiBaseUrl {
    // ApiConfig.baseUrl ends with '/api', but files using AppConfig expect it without '/api'.
    // So we strip the trailing '/api' from ApiConfig.baseUrl to remain compatible.
    final base = ApiConfig.baseUrl;
    return base.endsWith('/api') ? base.substring(0, base.length - 4) : base;
  }
}
