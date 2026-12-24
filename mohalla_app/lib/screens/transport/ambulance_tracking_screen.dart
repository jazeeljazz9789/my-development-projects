import 'dart:async';
import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/service_model.dart';
import '../../models/booking_model.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';

class AmbulanceTrackingScreen extends StatefulWidget {
  final String bookingId;
  final ProviderModel provider;
  final ServiceModel service;

  const AmbulanceTrackingScreen({
    super.key,
    required this.bookingId,
    required this.provider,
    required this.service,
  });

  @override
  State<AmbulanceTrackingScreen> createState() =>
      _AmbulanceTrackingScreenState();
}

class _AmbulanceTrackingScreenState extends State<AmbulanceTrackingScreen> {
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  String _rideStatus = 'Request Sent';
  Timer? _simulationTimer;
  int _statusIndex = 0;

  final List<String> _statuses = [
    'Request Sent',
    'Ambulance Assigned',
    'Ambulance En Route',
    'Arrived',
    'Trip Started',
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
          _showCompletionDialog();
        }
      } else {
        timer.cancel();
      }
    });
  }

  void _showCompletionDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text('Transport Completed',
            style: AppTextStyles.headingSmall
                .copyWith(color: AppColors.terracotta)),
        content: const Text('Patient has arrived at destination.'),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context); // dialog
              Navigator.pop(context); // tracking screen
            },
            child: const Text('Finish',
                style: TextStyle(color: AppColors.terracotta)),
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
        backgroundColor: AppColors.terracotta,
        elevation: 0,
        title: Text('Live Status',
            style:
                AppTextStyles.headingMedium.copyWith(color: Colors.white)),
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: Column(
        children: [
          // Map Placeholder
          Expanded(
            flex: 2,
            child: Container(
              width: double.infinity,
              color: const Color(0xFFE5E2D9),
              child: Stack(
                children: [
                  Center(
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppColors.terracotta.withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.emergency,
                          size: 64, color: AppColors.terracotta),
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
                      _rideStatus,
                      style: AppTextStyles.headingMedium
                          .copyWith(color: AppColors.terracotta),
                    ),
                    const SizedBox(height: 24),

                    // Ambulance Card
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppColors.terracotta.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                            color: AppColors.terracotta.withOpacity(0.3)),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.local_hospital,
                              color: AppColors.terracotta, size: 36),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(widget.provider.businessName,
                                    style: AppTextStyles.label.copyWith(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16)),
                                const SizedBox(height: 4),
                                Text(widget.service.name,
                                    style: AppTextStyles.caption.copyWith(
                                        color: AppColors.terracotta,
                                        fontWeight: FontWeight.bold)),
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
                            ],
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 24),

                    // Call Action
                    SizedBox(
                      width: double.infinity,
                      height: 50,
                      child: ElevatedButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.call, color: Colors.white),
                        label: Text('Call Ambulance Driver',
                            style: AppTextStyles.button.copyWith(
                                fontSize: 16, color: Colors.white)),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.terracotta,
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12)),
                          elevation: 0,
                        ),
                      ),
                    ),

                    const SizedBox(height: 32),

                    // Timeline
                    _buildTimelineRow('Request sent', true),
                    _buildTimelineRow('Ambulance assigned', _statusIndex >= 1),
                    _buildTimelineRow('Ambulance en route', _statusIndex >= 2),
                    _buildTimelineRow('Arrived', _statusIndex >= 3),
                    _buildTimelineRow('Trip started', _statusIndex >= 4),
                    _buildTimelineRow('Completed', _statusIndex >= 5,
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
                color: isDone ? AppColors.terracotta : AppColors.surface,
                border: Border.all(
                    color: isDone ? AppColors.terracotta : AppColors.border,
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
                color: isDone ? AppColors.terracotta : AppColors.border,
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
