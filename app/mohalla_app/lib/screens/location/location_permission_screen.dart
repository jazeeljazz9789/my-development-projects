import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../services/location_service.dart';

class LocationPermissionScreen extends StatefulWidget {
  final VoidCallback onLocationGranted;
  final VoidCallback onLocationSkipped;

  const LocationPermissionScreen({
    super.key,
    required this.onLocationGranted,
    required this.onLocationSkipped,
  });

  @override
  State<LocationPermissionScreen> createState() =>
      _LocationPermissionScreenState();
}

class _LocationPermissionScreenState extends State<LocationPermissionScreen> {
  final LocationService _locationService = LocationService();
  bool _isLoading = false;

  Future<void> _requestLocation() async {
    setState(() => _isLoading = true);

    final status = await _locationService.requestPermission();

    setState(() => _isLoading = false);

    if (status == LocationPermissionState.granted) {
      widget.onLocationGranted();
    } else if (status == LocationPermissionState.permanentlyDenied) {
      if (mounted) {
        _showSettingsDialog(context);
      }
    } else if (status == LocationPermissionState.serviceDisabled) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text(
                  'Location services are turned off. Please enable them.')),
        );
        _locationService.openLocationSettings();
      }
    }
  }

  void _showSettingsDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Location Disabled', style: AppTextStyles.headingMedium),
        content: Text(
            'Location permission is disabled. You can enable it from Settings to discover nearby services.',
            style: AppTextStyles.bodyMedium),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        backgroundColor: AppColors.surface,
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel',
                style: AppTextStyles.button
                    .copyWith(color: AppColors.textSecondary)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _locationService.openSettings();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.deepTeal,
              foregroundColor: Colors.white,
              elevation: 0,
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Open Settings'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(28.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Spacer(),

              // Location Icon with background
              Container(
                padding: const EdgeInsets.all(36),
                decoration: BoxDecoration(
                  color: AppColors.deepTeal.withOpacity(0.08),
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.location_on_rounded,
                    size: 72, color: AppColors.deepTeal),
              ),
              const SizedBox(height: 40),

              // Title
              Text(
                'Enable Location',
                style: AppTextStyles.headingLarge.copyWith(fontSize: 28),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 14),

              // Description
              Text(
                'We need your location to show\nnearby services and providers.',
                style: AppTextStyles.bodyMedium.copyWith(
                    color: AppColors.textSecondary, height: 1.5, fontSize: 15),
                textAlign: TextAlign.center,
              ),

              const Spacer(),

              // Buttons
              if (_isLoading)
                const CircularProgressIndicator(color: AppColors.deepTeal)
              else ...[
                SizedBox(
                  width: double.infinity,
                  height: 54,
                  child: ElevatedButton(
                    onPressed: _requestLocation,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.deepTeal,
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14)),
                    ),
                    child: Text('Enable Location',
                        style: AppTextStyles.button.copyWith(fontSize: 16)),
                  ),
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: TextButton(
                    onPressed: widget.onLocationSkipped,
                    child: Text(
                      'Skip for now',
                      style: AppTextStyles.label.copyWith(
                          color: AppColors.textSecondary, fontSize: 14),
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }
}
