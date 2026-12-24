import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../models/service_model.dart';
import 'booking_screen.dart';

class ServiceSelectionScreen extends StatefulWidget {
  final ProviderModel provider;
  final CategoryModel? category;

  const ServiceSelectionScreen(
      {super.key, required this.provider, this.category});

  @override
  State<ServiceSelectionScreen> createState() => _ServiceSelectionScreenState();
}

class _ServiceSelectionScreenState extends State<ServiceSelectionScreen> {
  ServiceModel? _selectedService;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        centerTitle: true,
        title: Text('Select Service',
            style: AppTextStyles.headingMedium
                .copyWith(color: AppColors.textPrimary)),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.textPrimary, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: Stack(
        children: [
          SingleChildScrollView(
            padding: const EdgeInsets.only(
                bottom: 100, left: 20, right: 20, top: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Provider summary
                Row(
                  children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: AppColors.softSurface,
                        shape: BoxShape.circle,
                        border: Border.all(color: AppColors.border, width: 1),
                      ),
                      child: Center(
                        child: Text(
                          widget.provider.name.substring(0, 1),
                          style: AppTextStyles.headingMedium
                              .copyWith(color: AppColors.deepTeal),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(widget.provider.name,
                              style: AppTextStyles.headingSmall
                                  .copyWith(color: AppColors.textPrimary)),
                          if (widget.category != null) ...[
                            const SizedBox(height: 4),
                            Text(widget.category!.name,
                                style: AppTextStyles.bodyMedium
                                    .copyWith(color: AppColors.textSecondary)),
                          ]
                        ],
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 32),

                Text('Available Services',
                    style: AppTextStyles.headingMedium
                        .copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 16),

                ListView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: widget.provider.services.length,
                  itemBuilder: (context, index) {
                    final service = widget.provider.services[index];
                    final isSelected = _selectedService == service;

                    return GestureDetector(
                      onTap: () {
                        setState(() {
                          _selectedService = service;
                        });
                      },
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.selectionLight
                              : AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                              color: isSelected
                                  ? AppColors.deepTeal
                                  : AppColors.border,
                              width: isSelected ? 2 : 1),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 40,
                              height: 40,
                              decoration: BoxDecoration(
                                color: isSelected
                                    ? AppColors.deepTeal
                                    : AppColors.softSurface,
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                Icons.home_repair_service_rounded,
                                color: isSelected
                                    ? AppColors.surface
                                    : AppColors.textSecondary,
                                size: 20,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    service.name,
                                    style: AppTextStyles.headingSmall
                                        .copyWith(color: AppColors.textPrimary),
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      Text('₹${service.price.toInt()}',
                                          style: AppTextStyles.label.copyWith(
                                              color: AppColors.textPrimary)),
                                      const SizedBox(width: 8),
                                      Text('·',
                                          style: AppTextStyles.bodyMedium
                                              .copyWith(
                                                  color:
                                                      AppColors.textSecondary)),
                                      const SizedBox(width: 8),
                                      Text(service.duration,
                                          style: AppTextStyles.bodyMedium
                                              .copyWith(
                                                  color:
                                                      AppColors.textSecondary)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 12),
                            Icon(
                              isSelected
                                  ? Icons.check_circle_rounded
                                  : Icons.radio_button_unchecked_rounded,
                              color: isSelected
                                  ? AppColors.deepTeal
                                  : AppColors.border,
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),

          // Sticky Bottom CTA
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.surface,
                boxShadow: const [
                  BoxShadow(
                      color: Color(0x05000000),
                      blurRadius: 10,
                      offset: Offset(0, -4)),
                ],
              ),
              child: SafeArea(
                top: false,
                child: ElevatedButton(
                  onPressed: _selectedService == null
                      ? null
                      : () {
                          Navigator.push(
                              context,
                              MaterialPageRoute(
                                  builder: (_) => BookingScreen(
                                        provider: widget.provider,
                                        service: _selectedService!,
                                      )));
                        },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _selectedService == null
                        ? AppColors.border
                        : AppColors.deepTeal,
                  ),
                  child: const Text('Continue'),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
