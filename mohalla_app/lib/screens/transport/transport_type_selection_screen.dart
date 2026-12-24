import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/location_model.dart';
import '../location/location_selection_screen.dart';
import 'transport_providers_screen.dart';

class TransportTypeSelectionScreen extends StatelessWidget {
  final LocationModel? currentLocation;

  const TransportTypeSelectionScreen({
    super.key,
    this.currentLocation,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('Transport & Emergencies',
            style: AppTextStyles.headingMedium
                .copyWith(color: AppColors.textPrimary)),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.textPrimary, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 500),
            child: ListView(
              padding: const EdgeInsets.all(24.0),
              children: [
                _buildTypeCard(
                  context,
                  title: 'Car',
                  description: 'Private/local car transportation',
                  icon: Icons.local_taxi_rounded,
                  type: 'car',
                ),
                const SizedBox(height: 16),
                _buildTypeCard(
                  context,
                  title: 'Auto',
                  description: 'Auto-rickshaw transportation',
                  icon: Icons.electric_rickshaw_rounded,
                  type: 'auto',
                ),
                const SizedBox(height: 16),
                _buildTypeCard(
                  context,
                  title: 'Ambulance',
                  description: 'Emergency ambulance service',
                  icon: Icons.emergency_rounded,
                  type: 'ambulance',
                  isEmergency: true,
                ),
                const SizedBox(height: 16),
                _buildTypeCard(
                  context,
                  title: 'Bus',
                  description: 'Local/private bus transportation',
                  icon: Icons.directions_bus_rounded,
                  type: 'bus',
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTypeCard(
    BuildContext context, {
    required String title,
    required String description,
    required IconData icon,
    required String type,
    bool isEmergency = false,
  }) {
    final Color mainColor =
        isEmergency ? AppColors.terracotta : AppColors.deepTeal;

    return GestureDetector(
      onTap: () {
        if (currentLocation != null) {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => TransportProvidersScreen(
                transportType: type,
                isEmergency: isEmergency,
                preferredLocation: currentLocation!,
              ),
            ),
          );
        } else {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => LocationSelectionScreen(
                transportType: type,
                isEmergency: isEmergency,
              ),
            ),
          );
        }
      },
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
              color:
                  isEmergency ? mainColor.withOpacity(0.5) : AppColors.border,
              width: isEmergency ? 2 : 1),
          boxShadow: [
            BoxShadow(
              color: mainColor.withOpacity(0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            )
          ],
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: mainColor.withOpacity(0.1),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                icon,
                color: mainColor,
                size: 32,
              ),
            ),
            const SizedBox(width: 20),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTextStyles.headingSmall.copyWith(
                      color: isEmergency ? mainColor : AppColors.textPrimary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: AppTextStyles.bodyMedium.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            Icon(Icons.arrow_forward_ios_rounded,
                color: AppColors.textSecondary.withOpacity(0.5), size: 18),
          ],
        ),
      ),
    );
  }
}
