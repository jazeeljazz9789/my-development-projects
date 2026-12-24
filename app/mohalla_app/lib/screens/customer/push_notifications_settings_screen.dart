import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';

class PushNotificationsSettingsScreen extends StatefulWidget {
  const PushNotificationsSettingsScreen({super.key});

  @override
  State<PushNotificationsSettingsScreen> createState() =>
      _PushNotificationsSettingsScreenState();
}

class _PushNotificationsSettingsScreenState
    extends State<PushNotificationsSettingsScreen> {
  bool _isLocalPushEnabled = true;
  PermissionStatus _systemPermissionStatus = PermissionStatus.denied;

  @override
  void initState() {
    super.initState();
    _loadPreferences();
    _checkSystemPermissions();
  }

  Future<void> _loadPreferences() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _isLocalPushEnabled = prefs.getBool('local_push_enabled') ?? true;
    });
  }

  Future<void> _checkSystemPermissions() async {
    final status = await Permission.notification.status;
    setState(() {
      _systemPermissionStatus = status;
    });
  }

  Future<void> _toggleLocalPush(bool value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('local_push_enabled', value);
    setState(() {
      _isLocalPushEnabled = value;
    });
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
        title: Text('Push Notifications', style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24.0),
        children: [
          // App-specific Toggle
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Enable Notifications',
                          style: AppTextStyles.bodyLarge),
                      const SizedBox(height: 4),
                      Text(
                        'Receive alerts and updates from Mohalla',
                        style: AppTextStyles.bodySmall
                            .copyWith(color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                ),
                Switch(
                  value: _isLocalPushEnabled,
                  activeColor: AppColors.deepTeal,
                  onChanged: _toggleLocalPush,
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          // System Permission Section
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Device Settings', style: AppTextStyles.headingSmall),
                const SizedBox(height: 8),
                Text(
                  'Current system permission: ${_systemPermissionStatus.isGranted ? "Granted" : "Denied"}',
                  style: AppTextStyles.bodyMedium,
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () async {
                      await openAppSettings();
                      _checkSystemPermissions();
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.deepTeal,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: Text(
                      'Open Android Settings',
                      style: AppTextStyles.button.copyWith(color: Colors.white),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
