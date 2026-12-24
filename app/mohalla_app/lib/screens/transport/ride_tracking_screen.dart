import 'dart:async';
import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/booking_model.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';

class RideTrackingScreen extends StatefulWidget {
  final String bookingId;
  final ProviderModel provider;
  final String pickup;
  final String destination;

  const RideTrackingScreen({
    super.key,
    required this.bookingId,
    required this.provider,
    required this.pickup,
    required this.destination,
  });

  @override
  State<RideTrackingScreen> createState() => _RideTrackingScreenState();
}

class _RideTrackingScreenState extends State<RideTrackingScreen> {
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  String _rideStatus = 'Assigned';
  Timer? _simulationTimer;
  int _statusIndex = 0;

  final List<String> _statuses = [
    'Assigned',
    'Arriving',
    'Arrived',
    'Started',
    'Completed'
  ];

  @override
  void initState() {
    super.initState();
    _startSimulation();
  }

  void _startSimulation() {
    _simulationTimer = Timer.periodic(const Duration(seconds: 4), (timer) {
      if (_statusIndex < _statuses.length - 1) {
        _statusIndex++;
        setState(() {
          _rideStatus = _statuses[_statusIndex];
        });

        if (_rideStatus == 'Completed') {
          _bookingRepository.updateBookingStatus(
              widget.bookingId, BookingStatus.completed);
          timer.cancel();
          _showRatingDialog();
        }
      } else {
        timer.cancel();
      }
    });
  }

  void _showRatingDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text('Ride Completed', style: AppTextStyles.headingSmall),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('How was your ride?'),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(
                  5,
                  (index) => const Icon(Icons.star_border,
                      color: AppColors.warmMarigold, size: 32)),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context); // dialog
              Navigator.pop(context); // tracking screen
            },
            child: const Text('Submit',
                style: TextStyle(color: AppColors.deepTeal)),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _simulationTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        title: Text('Ride Status', style: AppTextStyles.headingMedium),
        leading: IconButton(
          icon: Icon(Icons.close, color: AppColors.primaryText),
          onPressed: () {
            // Cancel ride if not started
            Navigator.pop(context);
          },
        ),
      ),
      body: Column(
        children: [
          // Map Placeholder
          Expanded(
            flex: 3,
            child: Container(
              width: double.infinity,
              color: const Color(0xFFE5E2D9),
              child: Stack(
                children: [
                  Center(
                    child: Icon(
                      widget.provider.providerTypeId == 'pt_auto'
                          ? Icons.electric_rickshaw
                          : Icons.local_taxi,
                      size: 64,
                      color: AppColors.deepTeal,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Tracking Info Bottom Sheet
          Expanded(
            flex: 4,
            child: Container(
              width: double.infinity,
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: const BorderRadius.only(
                    topLeft: Radius.circular(24),
                    topRight: Radius.circular(24)),
                boxShadow: const [
                  BoxShadow(
                      color: Color(0x10000000),
                      blurRadius: 16,
                      offset: Offset(0, -4))
                ],
              ),
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Status Header
                    Text(
                      _rideStatus == 'Completed'
                          ? 'Ride Finished'
                          : _rideStatus == 'Started'
                              ? 'On route to destination'
                              : 'Driver is $_rideStatus',
                      style: AppTextStyles.headingMedium,
                    ),
                    const SizedBox(height: 24),

                    // Driver Card
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppColors.softSurface,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Row(
                        children: [
                          CircleAvatar(
                            backgroundColor:
                                AppColors.deepTeal.withOpacity(0.1),
                            radius: 28,
                            child: const Icon(Icons.person,
                                color: AppColors.deepTeal, size: 28),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(widget.provider.ownerName,
                                    style: AppTextStyles.label.copyWith(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16)),
                                Row(
                                  children: [
                                    const Icon(Icons.star,
                                        color: AppColors.warmMarigold,
                                        size: 14),
                                    const SizedBox(width: 4),
                                    Text(widget.provider.rating.toString(),
                                        style: AppTextStyles.caption),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: AppColors.surface,
                                  borderRadius: BorderRadius.circular(4),
                                  border: Border.all(color: AppColors.border),
                                ),
                                child: Text(
                                    widget.provider.description
                                        .split(' - ')
                                        .first,
                                    style: AppTextStyles.caption
                                        .copyWith(fontWeight: FontWeight.bold)),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                  widget.provider.providerTypeId == 'pt_auto'
                                      ? 'Auto'
                                      : 'Car',
                                  style: AppTextStyles.caption),
                            ],
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 24),

                    // Actions
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () {},
                            icon: const Icon(Icons.call,
                                color: AppColors.deepTeal),
                            label: const Text('Call',
                                style: TextStyle(color: AppColors.deepTeal)),
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12)),
                              side: const BorderSide(color: AppColors.deepTeal),
                            ),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () {},
                            icon: const Icon(Icons.message,
                                color: AppColors.deepTeal),
                            label: const Text('Message',
                                style: TextStyle(color: AppColors.deepTeal)),
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12)),
                              side: const BorderSide(color: AppColors.deepTeal),
                            ),
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 32),

                    // Timeline
                    _buildTimelineRow('Ride requested', true),
                    _buildTimelineRow('Driver assigned', _statusIndex >= 0),
                    _buildTimelineRow('Driver arriving', _statusIndex >= 1),
                    _buildTimelineRow('Driver arrived', _statusIndex >= 2),
                    _buildTimelineRow('Trip started', _statusIndex >= 3),
                    _buildTimelineRow('Trip completed', _statusIndex >= 4,
                        isLast: true),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimelineRow(String text, bool isDone, {bool isLast = false}) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Column(
          children: [
            Container(
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isDone ? AppColors.deepTeal : AppColors.surface,
                border: Border.all(
                    color: isDone ? AppColors.deepTeal : AppColors.border,
                    width: 2),
              ),
              child: isDone
                  ? const Icon(Icons.check, size: 10, color: Colors.white)
                  : null,
            ),
            if (!isLast)
              Container(
                width: 2,
                height: 24,
                color: isDone ? AppColors.deepTeal : AppColors.border,
              ),
          ],
        ),
        const SizedBox(width: 16),
        Text(
          text,
          style: AppTextStyles.bodyMedium.copyWith(
            color: isDone ? AppColors.primaryText : AppColors.mutedText,
            fontWeight: isDone ? FontWeight.w600 : FontWeight.normal,
          ),
        ),
      ],
    );
  }
}
