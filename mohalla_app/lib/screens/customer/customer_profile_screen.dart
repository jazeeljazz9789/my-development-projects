import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../navigation/app_router.dart';
import '../../services/auth_service.dart';
import '../../services/location_service.dart';
import '../../models/location_model.dart';
import '../../core/network/api_client.dart';
import '../location/location_selection_screen.dart';
import 'saved_providers_screen.dart';
import 'settings_screen.dart';
import 'help_support_screen.dart';

class CustomerProfileScreen extends StatefulWidget {
  const CustomerProfileScreen({super.key});

  @override
  State<CustomerProfileScreen> createState() => _CustomerProfileScreenState();
}

class _CustomerProfileScreenState extends State<CustomerProfileScreen> {
  Map<String, String?>? _user;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadUser();
  }

  Future<void> _loadUser() async {
    final authService = AuthService(apiClient);
    final user = await authService.restoreSession();
    if (mounted) {
      setState(() {
        _user = user;
        _isLoading = false;
      });
    }
  }

  void _openLocation() async {
    final location = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => const LocationSelectionScreen(transportType: 'any'),
      ),
    );
    if (location != null && location is LocationModel && mounted) {
      LocationService().setCurrentLocation(location);
      final address = location.formattedAddress ?? location.locality ?? location.city;
      if (address != null && address.isNotEmpty) {
        try {
          await apiClient.put('/auth/me', body: {'location': address});
          final authService = AuthService(apiClient);
          final updated = await authService.restoreSession();
          if (mounted && updated != null) {
            setState(() {
              _user = updated;
            });
          }
        } catch (e) {
          debugPrint('Failed to sync location to profile: $e');
        }
      }
    }
  }

  void _openSavedProviders() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const SavedProvidersScreen()),
    );
  }

  void _openSettings() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const SettingsScreen()),
    );
  }

  void _openHelpSupport() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const HelpSupportScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
            child: CircularProgressIndicator(color: AppColors.deepTeal)),
      );
    }

    final name = _user?['name'] ?? 'User';
    final roleText = _user?['role'] != null
        ? _user!['role']![0].toUpperCase() + _user!['role']!.substring(1)
        : 'Customer';

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.deepTeal,
          onRefresh: _loadUser,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
            child: Column(
              children: [
              const SizedBox(height: 24),
              // Profile Avatar
              Container(
                width: 88,
                height: 88,
                decoration: BoxDecoration(
                  color: AppColors.softSurface,
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.border, width: 2),
                ),
                child: Center(
                  child: Text(
                    name.isNotEmpty ? name[0].toUpperCase() : 'U',
                    style: AppTextStyles.headingMedium.copyWith(
                      fontSize: 32,
                      color: AppColors.deepTeal.withOpacity(0.5),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text(name,
                  style: AppTextStyles.headingMedium.copyWith(fontSize: 22)),
              const SizedBox(height: 4),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                decoration: BoxDecoration(
                  color: AppColors.deepTeal.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  roleText,
                  style: AppTextStyles.caption.copyWith(
                    color: AppColors.deepTeal,
                    fontWeight: FontWeight.w600,
                    fontSize: 12,
                  ),
                ),
              ),
              const SizedBox(height: 28),

              // Contact Info Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  children: [
                    _buildInfoRow(Icons.phone_outlined,
                        _user?['phone'] ?? 'Not provided'),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Divider(color: AppColors.border, height: 1),
                    ),
                    _buildInfoRow(Icons.email_outlined,
                        _user?['email'] ?? 'Not provided'),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Divider(color: AppColors.border, height: 1),
                    ),
                    ValueListenableBuilder<LocationModel?>(
                      valueListenable: LocationService().locationNotifier,
                      builder: (context, location, _) {
                        return GestureDetector(
                          onTap: _openLocation,
                          child: _buildInfoRow(
                            Icons.location_on_outlined,
                            _getLocationDisplay(location),
                          ),
                        );
                      },
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Menu Items

              _buildProfileMenuItem(
                icon: Icons.favorite_rounded,
                title: 'Saved Providers',
                onTap: _openSavedProviders,
              ),
              _buildProfileMenuItem(
                icon: Icons.settings_rounded,
                title: 'Settings',
                onTap: _openSettings,
              ),
              _buildProfileMenuItem(
                icon: Icons.help_outline_rounded,
                title: 'Help & Support',
                onTap: _openHelpSupport,
              ),

              const SizedBox(height: 16),

              // Logout
              GestureDetector(
                onTap: () async {
                  final authService = AuthService(apiClient);
                  await authService.logout();
                  if (context.mounted) {
                    Navigator.pushNamedAndRemoveUntil(
                        context, AppRouter.roleSelection, (route) => false);
                  }
                },
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.error.withOpacity(0.3)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.logout_rounded,
                          color: AppColors.error, size: 20),
                      const SizedBox(width: 10),
                      Text('Logout',
                          style: AppTextStyles.button
                              .copyWith(color: AppColors.error, fontSize: 15)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    ),
  );
}

  String _getLocationDisplay(LocationModel? loc) {
    if (loc != null) {
      return loc.formattedAddress ?? loc.locality ?? loc.city ?? 'Update Location';
    }
    if (_user?['location'] != null && _user!['location']!.isNotEmpty) {
      return _user!['location']!;
    }
    return 'Update Location';
  }

  Widget _buildInfoRow(IconData icon, String value) {
    return Row(
      children: [
        Icon(icon, color: AppColors.deepTeal, size: 20),
        const SizedBox(width: 14),
        Expanded(
          child: Text(
            value,
            style: AppTextStyles.bodyMedium
                .copyWith(color: AppColors.textPrimary, fontSize: 14),
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  Widget _buildProfileMenuItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border, width: 1),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppColors.deepTeal.withOpacity(0.08),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: AppColors.deepTeal, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Text(title,
                  style: AppTextStyles.bodyLarge
                      .copyWith(fontWeight: FontWeight.w500, fontSize: 15)),
            ),
            Icon(Icons.arrow_forward_ios_rounded,
                color: AppColors.mutedText, size: 16),
          ],
        ),
      ),
    );
  }
}
