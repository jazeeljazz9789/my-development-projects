import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/location_model.dart';
import '../../services/location_service.dart';
import 'location_search_screen.dart';
import '../transport/transport_providers_screen.dart';

class LocationSelectionScreen extends StatefulWidget {
  final String transportType;
  final bool isEmergency;

  const LocationSelectionScreen({
    super.key,
    required this.transportType,
    this.isEmergency = false,
  });

  @override
  State<LocationSelectionScreen> createState() =>
      _LocationSelectionScreenState();
}

class _LocationSelectionScreenState extends State<LocationSelectionScreen> {
  final _locationService = LocationService();
  bool _isLoading = false;

  void _useCurrentLocation() async {
    setState(() => _isLoading = true);
    final location =
        await _locationService.getCurrentLocation(forceRefresh: true);
    if (mounted) {
      setState(() => _isLoading = false);
      if (location != null) {
        _navigateToProviders(location);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text(
                  'Failed to get current location. Please check permissions.')),
        );
      }
    }
  }

  void _searchLocation() async {
    final selectedLocation = await Navigator.push<LocationModel>(
      context,
      MaterialPageRoute(builder: (_) => const LocationSearchScreen()),
    );
    if (selectedLocation != null && mounted) {
      _navigateToProviders(selectedLocation);
    }
  }

  void _navigateToProviders(LocationModel location) {
    if (widget.transportType == 'any') {
      Navigator.pop(context, location);
    } else {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => TransportProvidersScreen(
            transportType: widget.transportType,
            isEmergency: widget.isEmergency,
            preferredLocation: location,
          ),
        ),
      );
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
        title: Text('Location', style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Where do you need the service?',
                  style: AppTextStyles.headingMedium),
              const SizedBox(height: 32),
              _buildOptionCard(
                icon: Icons.my_location,
                title: 'Use my current location',
                subtitle: 'Find services near you',
                onTap: _useCurrentLocation,
                isLoading: _isLoading,
              ),
              const SizedBox(height: 16),
              Center(
                child: Text('OR',
                    style: AppTextStyles.bodySmall.copyWith(
                        color: AppColors.textHint,
                        fontWeight: FontWeight.bold)),
              ),
              const SizedBox(height: 16),
              _buildOptionCard(
                icon: Icons.search,
                title: 'Search for a location',
                subtitle: 'Choose another area',
                onTap: _searchLocation,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildOptionCard({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
    bool isLoading = false,
  }) {
    return GestureDetector(
      onTap: isLoading ? null : onTap,
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.deepTeal.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: isLoading
                  ? const SizedBox(
                      width: 24,
                      height: 24,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: AppColors.deepTeal),
                    )
                  : Icon(icon, color: AppColors.deepTeal, size: 24),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: AppTextStyles.headingSmall.copyWith(fontSize: 16)),
                  const SizedBox(height: 4),
                  Text(subtitle,
                      style: AppTextStyles.bodyMedium
                          .copyWith(color: AppColors.textSecondary)),
                ],
              ),
            ),
            Icon(Icons.arrow_forward_ios_rounded,
                color: AppColors.textHint, size: 16),
          ],
        ),
      ),
    );
  }
}
