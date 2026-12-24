import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../navigation/app_router.dart';
import '../../models/provider_model.dart';
import '../../models/booking_model.dart';

class BookingConfirmationScreen extends StatelessWidget {
  final ProviderModel provider;
  final BookingModel booking;

  const BookingConfirmationScreen({
    super.key,
    required this.provider,
    required this.booking,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  color: AppColors.successBackground,
                  shape: BoxShape.circle,
                  boxShadow: [
                    BoxShadow(
                        color: AppColors.success.withOpacity(0.2),
                        blurRadius: 24,
                        offset: const Offset(0, 8)),
                  ],
                ),
                child: const Icon(
                  Icons.check_rounded,
                  color: AppColors.success,
                  size: 48,
                ),
              ),
              const SizedBox(height: 32),
              Text(
                'Booking Request Sent!',
                style: AppTextStyles.displayLarge.copyWith(fontSize: 28),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              Text(
                'Your request has been sent to ${provider.name}. They will confirm your booking shortly.',
                style: AppTextStyles.bodyLarge
                    .copyWith(color: AppColors.secondaryText),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 40),
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: AppColors.border),
                  boxShadow: const [
                    BoxShadow(
                        color: Color(0x05000000),
                        blurRadius: 16,
                        offset: Offset(0, 8)),
                  ],
                ),
                child: Column(
                  children: [
                    _buildRow('Booking ID', '#${booking.id.substring(0, 8)}'),
                    const SizedBox(height: 16),
                    _buildRow('Status', 'Pending Confirmation',
                        color: AppColors.warning),
                    const SizedBox(height: 16),
                    _buildRow(
                        'Date & Time', '${booking.date}, ${booking.time}'),
                    const SizedBox(height: 16),
                    Divider(color: AppColors.border),
                    const SizedBox(height: 16),
                    _buildRow('Total Amount', '₹${booking.price}',
                        isTotal: true),
                  ],
                ),
              ),
              const SizedBox(height: 48),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    // Navigate to Bookings tab in CustomerMainLayout
                    Navigator.pushNamedAndRemoveUntil(
                        context, AppRouter.customerHome, (route) => false);
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.deepTeal,
                    padding: const EdgeInsets.symmetric(vertical: 18),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16)),
                  ),
                  child: const Text('View My Bookings'),
                ),
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: OutlinedButton(
                  onPressed: () {
                    Navigator.pushNamedAndRemoveUntil(
                        context, AppRouter.customerHome, (route) => false);
                  },
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 18),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16)),
                    side: BorderSide(color: AppColors.border, width: 1.5),
                  ),
                  child: Text('Back to Home',
                      style: AppTextStyles.button
                          .copyWith(color: AppColors.primaryText)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRow(String label, String value,
      {Color? color, bool isTotal = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label,
            style: AppTextStyles.bodyMedium
                .copyWith(color: AppColors.secondaryText)),
        Text(
          value,
          style: isTotal
              ? AppTextStyles.headingSmall.copyWith(color: AppColors.deepTeal)
              : AppTextStyles.label
                  .copyWith(color: color ?? AppColors.primaryText),
        ),
      ],
    );
  }
}
