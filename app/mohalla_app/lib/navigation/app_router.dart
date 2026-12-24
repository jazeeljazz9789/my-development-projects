import 'package:flutter/material.dart';

import '../screens/splash/splash_screen.dart';
import '../screens/onboarding/onboarding_screen.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/register_screen.dart';
import '../screens/auth/role_selection_screen.dart';
import '../screens/customer/customer_main_layout.dart';
import '../screens/entrepreneur/entrepreneur_home_screen.dart';
import '../screens/admin/admin_home_screen.dart';

class AppRouter {
  static const String splash = '/';
  static const String onboarding = '/onboarding';
  static const String roleSelection = '/role_selection';
  static const String login = '/login';
  static const String register = '/register';
  static const String customerHome = '/customer/home';
  static const String entrepreneurHome = '/entrepreneur/home';
  static const String adminHome = '/admin/home';

  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case splash:
        return MaterialPageRoute(builder: (_) => const SplashScreen());
      case onboarding:
        return MaterialPageRoute(builder: (_) => const OnboardingScreen());
      case roleSelection:
        return MaterialPageRoute(builder: (_) => const RoleSelectionScreen());
      case login:
        final role = settings.arguments as String? ?? 'customer';
        return MaterialPageRoute(
            builder: (_) => LoginScreen(initialRole: role));
      case register:
        final role = settings.arguments as String? ?? 'customer';
        return MaterialPageRoute(
            builder: (_) => RegisterScreen(initialRole: role));
      case customerHome:
        return MaterialPageRoute(builder: (_) => const CustomerMainLayout());
      case entrepreneurHome:
        return MaterialPageRoute(
            builder: (_) => const EntrepreneurHomeScreen());
      case adminHome:
        return MaterialPageRoute(builder: (_) => const AdminHomeScreen());
      case '/provider_profile':
        // normally we'd pass args, keeping it simple for now
        return MaterialPageRoute(
            builder: (_) =>
                const Scaffold(body: Center(child: Text('Provider Profile'))));
      case '/booking':
        return MaterialPageRoute(
            builder: (_) =>
                const Scaffold(body: Center(child: Text('Booking'))));
      case '/booking_confirmation':
        return MaterialPageRoute(
            builder: (_) => const Scaffold(
                body: Center(child: Text('Booking Confirmation'))));
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(child: Text('No route defined for ${settings.name}')),
          ),
        );
    }
  }
}
