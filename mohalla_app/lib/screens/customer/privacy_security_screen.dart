import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../services/auth_service.dart';
import '../../core/network/api_client.dart';
import '../../navigation/app_router.dart';

class PrivacySecurityScreen extends StatefulWidget {
  const PrivacySecurityScreen({super.key});

  @override
  State<PrivacySecurityScreen> createState() => _PrivacySecurityScreenState();
}

class _PrivacySecurityScreenState extends State<PrivacySecurityScreen> {
  PermissionStatus _locationStatus = PermissionStatus.denied;
  PermissionStatus _notificationStatus = PermissionStatus.denied;

  @override
  void initState() {
    super.initState();
    _checkPermissions();
  }

  Future<void> _checkPermissions() async {
    final locStatus = await Permission.location.status;
    final notifStatus = await Permission.notification.status;
    setState(() {
      _locationStatus = locStatus;
      _notificationStatus = notifStatus;
    });
  }

  Future<void> _logout() async {
    final authService = AuthService(apiClient);
    await authService.logout();
    if (mounted) {
      Navigator.pushNamedAndRemoveUntil(
          context, AppRouter.roleSelection, (route) => false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: AppColors.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text('Privacy & Security', style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24.0),
        children: [
          _buildSectionHeader('Permissions'),
          Container(
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              children: [
                _buildPermissionRow(
                  icon: Icons.location_on_outlined,
                  title: 'Location Permission',
                  status: _locationStatus.isGranted ? 'Granted' : 'Denied',
                  onTap: () async {
                    await openAppSettings();
                    _checkPermissions();
                  },
                ),
                Divider(color: AppColors.border, height: 1),
                _buildPermissionRow(
                  icon: Icons.notifications_none_rounded,
                  title: 'Notifications Permission',
                  status: _notificationStatus.isGranted ? 'Granted' : 'Denied',
                  onTap: () async {
                    await openAppSettings();
                    _checkPermissions();
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 32),
          _buildSectionHeader('Account & Data'),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Text(
              'Your account data is associated with your Mohalla account and is kept secure. We do not expose tokens or secrets.',
              style: AppTextStyles.bodyMedium
                  .copyWith(color: AppColors.textSecondary, height: 1.5),
            ),
          ),
          const SizedBox(height: 32),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _logout,
              icon: const Icon(Icons.logout_rounded, color: AppColors.error),
              label: Text(
                'Logout',
                style: AppTextStyles.button.copyWith(color: AppColors.error),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.surface,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                  side: BorderSide(color: AppColors.error.withOpacity(0.3)),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12, left: 4),
      child: Text(
        title.toUpperCase(),
        style: AppTextStyles.label.copyWith(
          color: AppColors.textHint,
          letterSpacing: 1.2,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Widget _buildPermissionRow({
    required IconData icon,
    required String title,
    required String status,
    required VoidCallback onTap,
  }) {
    return ListTile(
      onTap: onTap,
      leading: Icon(icon, color: AppColors.deepTeal),
      title: Text(title, style: AppTextStyles.bodyLarge),
      subtitle: Text('Status: $status',
          style:
              AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
      trailing: Icon(Icons.open_in_new_rounded,
          size: 18, color: AppColors.textHint),
    );
  }
}
