import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/booking_model.dart';
import '../../models/provider_model.dart';
import '../../repositories/booking_repository.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';

class MyBookingsScreen extends StatefulWidget {
  const MyBookingsScreen({super.key});

  @override
  State<MyBookingsScreen> createState() => _MyBookingsScreenState();
}

class _MyBookingsScreenState extends State<MyBookingsScreen> {
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  bool _isLoading = true;
  List<BookingModel> _bookings = [];
  Map<String, ProviderModel> _providersMap = {};

  int _selectedTabIndex = 0;
  final List<String> _tabs = ['Upcoming', 'Completed', 'Cancelled'];

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final bookings = await _bookingRepository.getBookingsForCustomer('u1');
      final Map<String, ProviderModel> providers = {};
      for (var b in bookings) {
        if (!providers.containsKey(b.providerId)) {
          final p = await _providerRepository.getProviderById(b.providerId);
          if (p != null) providers[b.providerId] = p;
        }
      }

      if (mounted) {
        setState(() {
          _bookings = bookings;
          _providersMap = providers;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to load bookings: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('My Bookings', style: AppTextStyles.headingMedium),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : Column(
              children: [
                // Custom Segmented Control (Pill shaped)
                Container(
                  margin:
                      const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: AppColors.border.withOpacity(0.5),
                    borderRadius: BorderRadius.circular(100),
                  ),
                  child: Row(
                    children: List.generate(_tabs.length, (index) {
                      final isSelected = _selectedTabIndex == index;
                      return Expanded(
                        child: GestureDetector(
                          onTap: () =>
                              setState(() => _selectedTabIndex = index),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            decoration: BoxDecoration(
                              color: isSelected
                                  ? AppColors.surface
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(100),
                              boxShadow: isSelected
                                  ? [
                                      const BoxShadow(
                                          color: Color(0x0A000000),
                                          blurRadius: 8,
                                          offset: Offset(0, 2))
                                    ]
                                  : [],
                            ),
                            alignment: Alignment.center,
                            child: Text(
                              _tabs[index],
                              style: AppTextStyles.label.copyWith(
                                color: isSelected
                                    ? AppColors.primaryText
                                    : AppColors.secondaryText,
                                fontWeight: isSelected
                                    ? FontWeight.w600
                                    : FontWeight.w500,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                ),

                Expanded(
                  child: _buildCurrentTabContent(),
                ),
              ],
            ),
    );
  }

  Widget _buildCurrentTabContent() {
    List<BookingStatus> statuses = [];
    if (_selectedTabIndex == 0)
      statuses = [BookingStatus.pending, BookingStatus.confirmed];
    if (_selectedTabIndex == 1) statuses = [BookingStatus.completed];
    if (_selectedTabIndex == 2)
      statuses = [BookingStatus.cancelled, BookingStatus.rejected];

    return _buildBookingList(statuses);
  }

  Widget _buildBookingList(List<BookingStatus> statuses) {
    final filtered =
        _bookings.where((b) => statuses.contains(b.status)).toList();

    if (filtered.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.calendar_today_rounded,
                size: 64, color: AppColors.mutedText),
            const SizedBox(height: 16),
            Text('No bookings found', style: AppTextStyles.headingMedium),
            const SizedBox(height: 8),
            Text('Your bookings will appear here.',
                style: AppTextStyles.bodyMedium),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      itemCount: filtered.length,
      itemBuilder: (context, index) {
        final booking = filtered[index];
        final provider = _providersMap[booking.providerId];

        if (booking.bookingType == 'RIDE') {
          return _buildRideHistoryCard(booking, provider);
        } else if (booking.bookingType == 'AMBULANCE') {
          return _buildAmbulanceHistoryCard(booking, provider);
        }

        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: AppColors.border),
            boxShadow: const [
              BoxShadow(
                  color: Color(0x04000000),
                  blurRadius: 8,
                  offset: Offset(0, 4)),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      provider?.businessName ?? 'Unknown Provider',
                      style: AppTextStyles.headingSmall,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  _buildStatusBadge(booking.status),
                ],
              ),
              const SizedBox(height: 8),
              Text(booking.serviceName,
                  style: AppTextStyles.bodyLarge
                      .copyWith(color: AppColors.secondaryText)),
              const SizedBox(height: 16),
              Divider(color: AppColors.border),
              const SizedBox(height: 16),
              Row(
                children: [
                  Icon(Icons.calendar_month_rounded,
                      size: 16, color: AppColors.textSecondary),
                  const SizedBox(width: 6),
                  Text(booking.date,
                      style: AppTextStyles.caption
                          .copyWith(color: AppColors.textSecondary)),
                  const SizedBox(width: 16),
                  Icon(Icons.access_time_rounded,
                      size: 16, color: AppColors.textSecondary),
                  const SizedBox(width: 6),
                  Text(booking.time,
                      style: AppTextStyles.caption
                          .copyWith(color: AppColors.textSecondary)),
                  const Spacer(),
                  Text('₹${booking.price.toInt()}',
                      style: AppTextStyles.headingSmall
                          .copyWith(color: AppColors.deepTeal)),
                ],
              ),
              _buildRatingSection(booking),
            ],
          ),
        );
      },
    );
  }

  Widget _buildStatusBadge(BookingStatus status) {
    Color bg;
    Color text;
    String label;

    switch (status) {
      case BookingStatus.pending:
        bg = AppColors.warning.withOpacity(0.1);
        text = AppColors.warning;
        label = 'Pending';
        break;
      case BookingStatus.confirmed:
        bg = AppColors.deepTeal.withOpacity(0.1);
        text = AppColors.deepTeal;
        label = 'Confirmed';
        break;
      case BookingStatus.completed:
        bg = AppColors.success.withOpacity(0.1);
        text = AppColors.success;
        label = 'Completed';
        break;
      case BookingStatus.cancelled:
      case BookingStatus.rejected:
        bg = AppColors.errorBackground;
        text = AppColors.error;
        label = status == BookingStatus.cancelled ? 'Cancelled' : 'Rejected';
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        label,
        style: AppTextStyles.caption.copyWith(
          color: text,
          fontWeight: FontWeight.w600,
          fontSize: 11,
        ),
      ),
    );
  }

  Widget _buildRideHistoryCard(BookingModel booking, ProviderModel? provider) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.border),
        boxShadow: const [
          BoxShadow(
              color: Color(0x04000000), blurRadius: 8, offset: Offset(0, 4))
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                  booking.serviceName.toLowerCase().contains('auto')
                      ? Icons.electric_rickshaw
                      : Icons.local_taxi,
                  color: AppColors.deepTeal),
              const SizedBox(width: 12),
              Expanded(
                child: Text('${booking.serviceName} Ride',
                    style: AppTextStyles.headingSmall),
              ),
              _buildStatusBadge(booking.status),
            ],
          ),
          const SizedBox(height: 16),
          Text('${booking.pickupLocation} → ${booking.destinationLocation}',
              style: AppTextStyles.bodyMedium),
          const SizedBox(height: 12),
          Divider(color: AppColors.border),
          const SizedBox(height: 12),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('₹${booking.price}',
                  style: AppTextStyles.headingSmall
                      .copyWith(color: AppColors.deepTeal)),
              Text(booking.date, style: AppTextStyles.caption),
            ],
          ),
          _buildRatingSection(booking),
        ],
      ),
    );
  }

  Widget _buildAmbulanceHistoryCard(
      BookingModel booking, ProviderModel? provider) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.terracotta.withOpacity(0.05),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.terracotta.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.emergency, color: AppColors.terracotta),
              const SizedBox(width: 12),
              Expanded(
                child: Text('Emergency Transport',
                    style: AppTextStyles.headingSmall
                        .copyWith(color: AppColors.terracotta)),
              ),
              _buildStatusBadge(booking.status),
            ],
          ),
          const SizedBox(height: 16),
          Text('${booking.pickupLocation} → ${booking.destinationLocation}',
              style: AppTextStyles.bodyMedium),
          const SizedBox(height: 12),
          Text('Type: ${booking.serviceName}', style: AppTextStyles.caption),
          const SizedBox(height: 12),
          Divider(color: AppColors.border),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(provider?.businessName ?? 'Ambulance Service',
                  style: AppTextStyles.label
                      .copyWith(fontWeight: FontWeight.bold)),
              Text(booking.date, style: AppTextStyles.caption),
            ],
          ),
          _buildRatingSection(booking),
        ],
      ),
    );
  }

  Widget _buildRatingSection(BookingModel booking) {
    if (booking.status != BookingStatus.completed)
      return const SizedBox.shrink();

    if (booking.ratingGiven != null) {
      return Padding(
        padding: const EdgeInsets.only(top: 16.0),
        child: Row(
          children: [
            const Icon(Icons.star, color: Colors.amber, size: 20),
            const SizedBox(width: 8),
            Text('You rated ${booking.ratingGiven} stars',
                style: AppTextStyles.label
                    .copyWith(color: AppColors.textSecondary)),
          ],
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.only(top: 16.0),
      child: SizedBox(
        width: double.infinity,
        child: OutlinedButton(
          onPressed: () => _showRatingDialog(booking),
          style: OutlinedButton.styleFrom(
            foregroundColor: AppColors.deepTeal,
            side: const BorderSide(color: AppColors.deepTeal),
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          ),
          child: const Text('Rate this service'),
        ),
      ),
    );
  }

  void _showRatingDialog(BookingModel booking) {
    int selectedRating = 5;
    final commentController = TextEditingController();
    bool isSubmitting = false;

    showDialog(
      context: context,
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20)),
              title: const Text('Rate Service'),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('How was your experience?',
                      textAlign: TextAlign.center),
                  const SizedBox(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(5, (index) {
                      return IconButton(
                        icon: Icon(
                          index < selectedRating
                              ? Icons.star
                              : Icons.star_border,
                          color: Colors.amber,
                          size: 32,
                        ),
                        onPressed: () {
                          setDialogState(() {
                            selectedRating = index + 1;
                          });
                        },
                      );
                    }),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: commentController,
                    maxLines: 3,
                    decoration: InputDecoration(
                      hintText: 'Leave an optional review...',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: isSubmitting ? null : () => Navigator.pop(context),
                  child: const Text('Cancel'),
                ),
                ElevatedButton(
                  onPressed: isSubmitting
                      ? null
                      : () async {
                          setDialogState(() => isSubmitting = true);
                          try {
                            await _bookingRepository.rateBooking(booking.id,
                                selectedRating, commentController.text.trim());
                            if (mounted) {
                              Navigator.pop(context);
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                    content:
                                        Text('Thank you for your rating!')),
                              );
                              _loadData();
                            }
                          } catch (e) {
                            setDialogState(() => isSubmitting = false);
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                    content:
                                        Text('Failed to submit rating: $e')),
                              );
                            }
                          }
                        },
                  style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.deepTeal),
                  child: isSubmitting
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Submit',
                          style: TextStyle(color: Colors.white)),
                ),
              ],
            );
          },
        );
      },
    );
  }
}
