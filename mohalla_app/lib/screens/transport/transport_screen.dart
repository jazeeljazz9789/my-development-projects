import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import 'vehicle_selection_screen.dart';

class TransportScreen extends StatefulWidget {
  final String initialMode; // 'auto' or 'car'

  const TransportScreen({super.key, this.initialMode = 'auto'});

  @override
  State<TransportScreen> createState() => _TransportScreenState();
}

class _TransportScreenState extends State<TransportScreen> {
  late String _selectedMode;
  final TextEditingController _pickupController =
      TextEditingController(text: 'Current location');
  final TextEditingController _destinationController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedMode = widget.initialMode;
  }

  @override
  void dispose() {
    _pickupController.dispose();
    _destinationController.dispose();
    super.dispose();
  }

  void _proceedToSelection() {
    if (_destinationController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please enter a destination')));
      return;
    }

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => VehicleSelectionScreen(
          mode: _selectedMode,
          pickup: _pickupController.text,
          destination: _destinationController.text,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        title: Text('Where are you going?', style: AppTextStyles.headingMedium),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.primaryText, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: Column(
        children: [
          // Input Section
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: const BorderRadius.only(
                bottomLeft: Radius.circular(32),
                bottomRight: Radius.circular(32),
              ),
              boxShadow: const [
                BoxShadow(
                    color: Color(0x05000000),
                    blurRadius: 12,
                    offset: Offset(0, 4)),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildLocationField(
                  controller: _pickupController,
                  icon: Icons.my_location_rounded,
                  iconColor: AppColors.deepTeal,
                  label: 'Pickup',
                ),
                Padding(
                  padding: const EdgeInsets.only(left: 20.0),
                  child: Container(
                    height: 24,
                    width: 2,
                    color: AppColors.border,
                  ),
                ),
                _buildLocationField(
                  controller: _destinationController,
                  icon: Icons.location_on_rounded,
                  iconColor: AppColors.error,
                  label: 'Where to?',
                  autoFocus: true,
                ),
              ],
            ),
          ),

          const SizedBox(height: 32),

          // Mode Selection
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Choose transport', style: AppTextStyles.headingSmall),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: _buildModeCard(
                        mode: 'auto',
                        title: 'Auto',
                        icon: Icons.electric_rickshaw,
                        isSelected: _selectedMode == 'auto',
                        color: AppColors.warmMarigold,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildModeCard(
                        mode: 'car',
                        title: 'Car',
                        icon: Icons.local_taxi,
                        isSelected: _selectedMode == 'car',
                        color: AppColors.deepTeal,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const Spacer(),

          // Action
          Padding(
            padding: const EdgeInsets.all(24.0),
            child: SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                onPressed: _proceedToSelection,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.deepTeal,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16)),
                  elevation: 0,
                ),
                child: Text('Search Rides',
                    style: AppTextStyles.button.copyWith(fontSize: 16)),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLocationField({
    required TextEditingController controller,
    required IconData icon,
    required Color iconColor,
    required String label,
    bool autoFocus = false,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.softSurface,
        borderRadius: BorderRadius.circular(16),
      ),
      child: TextField(
        controller: controller,
        autofocus: autoFocus,
        style: AppTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.w500),
        decoration: InputDecoration(
          hintText: label,
          hintStyle:
              AppTextStyles.bodyLarge.copyWith(color: AppColors.mutedText),
          prefixIcon: Icon(icon, color: iconColor, size: 20),
          border: InputBorder.none,
          contentPadding:
              const EdgeInsets.symmetric(vertical: 16, horizontal: 16),
        ),
      ),
    );
  }

  Widget _buildModeCard({
    required String mode,
    required String title,
    required IconData icon,
    required bool isSelected,
    required Color color,
  }) {
    return GestureDetector(
      onTap: () => setState(() => _selectedMode = mode),
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: isSelected ? color.withOpacity(0.1) : AppColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? color : AppColors.border,
            width: isSelected ? 2 : 1,
          ),
        ),
        child: Column(
          children: [
            Icon(icon,
                color: isSelected ? color : AppColors.secondaryText, size: 40),
            const SizedBox(height: 12),
            Text(
              title,
              style: AppTextStyles.label.copyWith(
                color: isSelected ? color : AppColors.secondaryText,
                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
