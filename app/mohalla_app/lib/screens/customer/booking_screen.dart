import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/service_model.dart';
import '../../models/booking_model.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';
import 'booking_confirmation_screen.dart';

class BookingScreen extends StatefulWidget {
  final ProviderModel provider;
  final ServiceModel service;

  const BookingScreen(
      {super.key, required this.provider, required this.service});

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  final List<Map<String, String>> _dates = [
    {'day': 'Today', 'date': '12'},
    {'day': 'Tue', 'date': '13'},
    {'day': 'Wed', 'date': '14'},
    {'day': 'Thu', 'date': '15'},
    {'day': 'Fri', 'date': '16'},
  ];

  final List<String> _timeSlots = [
    '9:00 AM',
    '11:00 AM',
    '1:00 PM',
    '3:00 PM',
    '5:00 PM',
    '7:00 PM',
  ];

  int _selectedDateIndex = 0;
  String? _selectedTime;
  final _notesController = TextEditingController();
  bool _isSubmitting = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        centerTitle: true,
        title: Text('Book Service',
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
                left: 20, right: 20, top: 16, bottom: 120),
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
                          const SizedBox(height: 4),
                          Text('Provider',
                              style: AppTextStyles.bodyMedium
                                  .copyWith(color: AppColors.textSecondary)),
                        ],
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 24),
                Divider(color: AppColors.border),
                const SizedBox(height: 24),

                // Service summary
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(widget.service.name,
                              style: AppTextStyles.headingSmall
                                  .copyWith(color: AppColors.textPrimary)),
                          const SizedBox(height: 4),
                          Text(widget.service.duration,
                              style: AppTextStyles.bodyMedium
                                  .copyWith(color: AppColors.textSecondary)),
                        ],
                      ),
                    ),
                    Text('₹${widget.service.price.toInt()}',
                        style: AppTextStyles.headingSmall
                            .copyWith(color: AppColors.deepTeal)),
                  ],
                ),

                const SizedBox(height: 32),

                Text('Select Date',
                    style: AppTextStyles.headingMedium
                        .copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 16),

                SizedBox(
                  height: 80,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    itemCount: _dates.length,
                    itemBuilder: (context, index) {
                      final isSelected = _selectedDateIndex == index;
                      return GestureDetector(
                        onTap: () => setState(() => _selectedDateIndex = index),
                        child: Container(
                          width: 64,
                          margin: const EdgeInsets.only(right: 12),
                          decoration: BoxDecoration(
                            color: isSelected
                                ? AppColors.deepTeal
                                : AppColors.surface,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                                color: isSelected
                                    ? AppColors.deepTeal
                                    : AppColors.border),
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                _dates[index]['day']!,
                                style: AppTextStyles.caption.copyWith(
                                  color: isSelected
                                      ? AppColors.surface
                                      : AppColors.textSecondary,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                _dates[index]['date']!,
                                style: AppTextStyles.headingSmall.copyWith(
                                  color: isSelected
                                      ? AppColors.surface
                                      : AppColors.textPrimary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),

                const SizedBox(height: 32),

                Text('Available Time Slots',
                    style: AppTextStyles.headingMedium
                        .copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 12,
                  runSpacing: 12,
                  children: _timeSlots.map((slot) {
                    final isSelected = _selectedTime == slot;
                    return GestureDetector(
                      onTap: () => setState(() => _selectedTime = slot),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 20, vertical: 12),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.deepTeal
                              : AppColors.surface,
                          borderRadius: BorderRadius.circular(
                              30), // Compact rounded chips
                          border: Border.all(
                              color: isSelected
                                  ? AppColors.deepTeal
                                  : AppColors.border),
                        ),
                        child: Text(
                          slot,
                          style: AppTextStyles.label.copyWith(
                            color: isSelected
                                ? AppColors.surface
                                : AppColors.textPrimary,
                            fontWeight:
                                isSelected ? FontWeight.w600 : FontWeight.w500,
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),

                const SizedBox(height: 32),

                Text('Additional Notes',
                    style: AppTextStyles.headingMedium
                        .copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 12),
                TextField(
                  controller: _notesController,
                  maxLines: 4,
                  style: AppTextStyles.bodyMedium,
                  decoration: const InputDecoration(
                    hintText: 'Please call me before arriving.',
                    alignLabelWithHint: true,
                  ),
                ),
              ],
            ),
          ),

          // Sticky Bottom Summary & Button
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
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Total',
                            style: AppTextStyles.headingSmall
                                .copyWith(color: AppColors.textPrimary)),
                        Text('₹${widget.service.price.toInt()}',
                            style: AppTextStyles.headingMedium
                                .copyWith(color: AppColors.deepTeal)),
                      ],
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: _selectedTime == null || _isSubmitting
                            ? null
                            : () async {
                                setState(() {
                                  _isSubmitting = true;
                                });
                                final dateStr =
                                    '${_dates[_selectedDateIndex]['day']}, ${_dates[_selectedDateIndex]['date']} Oct 2026';

                                try {
                                  final bookingRepo =
                                      ApiBookingRepository(apiClient);
                                  final newBooking = BookingModel(
                                    id: '', // Will be generated by backend
                                    customerId:
                                        'u1', // Hardcoded user id for now
                                    providerId: widget.provider.id,
                                    serviceId: widget.service.id,
                                    serviceName: widget.service.name,
                                    date: dateStr,
                                    time: _selectedTime!,
                                    price: widget.service.price,
                                    notes: _notesController.text,
                                    status: BookingStatus.pending,
                                  );

                                  final savedBooking = await bookingRepo
                                      .createBooking(newBooking);

                                  if (mounted) {
                                    Navigator.pushReplacement(
                                      context,
                                      MaterialPageRoute(
                                        builder: (_) =>
                                            BookingConfirmationScreen(
                                          booking: savedBooking,
                                          provider: widget.provider,
                                        ),
                                      ),
                                    );
                                  }
                                } catch (e) {
                                  if (mounted) {
                                    setState(() {
                                      _isSubmitting = false;
                                    });
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                          content: Text(
                                              'Failed to create booking: $e')),
                                    );
                                  }
                                }
                              },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: _selectedTime == null
                              ? AppColors.border
                              : AppColors.deepTeal,
                        ),
                        child: const Text('Confirm Booking'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
