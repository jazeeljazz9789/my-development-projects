import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/service_model.dart';
import '../../models/booking_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';
import 'ride_tracking_screen.dart';

class VehicleSelectionScreen extends StatefulWidget {
  final String mode;
  final String pickup;
  final String destination;

  const VehicleSelectionScreen({
    super.key,
    required this.mode,
    required this.pickup,
    required this.destination,
  });

  @override
  State<VehicleSelectionScreen> createState() => _VehicleSelectionScreenState();
}

class _VehicleSelectionScreenState extends State<VehicleSelectionScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  bool _isLoading = true;
  List<ProviderModel> _providers = [];
  ProviderModel? _selectedProvider;
  ServiceModel? _selectedService;

  @override
  void initState() {
    super.initState();
    _loadVehicles();
  }

  Future<void> _loadVehicles() async {
    try {
      String transportType;
      final modeLower = widget.mode.toLowerCase().trim();
      if (modeLower == 'auto') {
        transportType = 'auto';
      } else if (modeLower == 'taxi' || modeLower == 'car') {
        transportType = 'car';
      } else {
        transportType = modeLower;
      }

      List<ProviderModel> provs = await _providerRepository.getProviders(
        category: 'c_transport',
        transportType: transportType,
      );

      if (mounted) {
        setState(() {
          _providers = provs;
          if (_providers.isNotEmpty) {
            _selectedProvider = _providers.first;
            if (_selectedProvider!.services.isNotEmpty) {
              _selectedService = _selectedProvider!.services.first;
            } else {
              _selectedService = ServiceModel(
                id: 'srv_${_selectedProvider!.id}',
                name: widget.mode.toLowerCase() == 'auto'
                    ? 'Auto Ride'
                    : 'Car Ride',
                price: _selectedProvider!.startingPrice > 0
                    ? _selectedProvider!.startingPrice.toInt()
                    : (widget.mode.toLowerCase() == 'auto' ? 85 : 180),
                duration: 'Nearby',
                description: widget.mode.toLowerCase() == 'auto'
                    ? 'Standard auto rickshaw'
                    : 'Standard car ride',
                isActive: true,
              );
            }
          }
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _confirmRide() async {
    if (_selectedProvider == null || _selectedService == null) return;

    // Show finding ride dialog
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => AlertDialog(
        backgroundColor: AppColors.surface,
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(color: AppColors.deepTeal),
            SizedBox(height: 24),
            Text('Finding your ride...',
                style: TextStyle(fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );

    try {
      final newBooking = BookingModel(
        id: '',
        customerId: 'u1',
        providerId: _selectedProvider!.id,
        serviceId: _selectedService!.id,
        serviceName: _selectedService!.name,
        date: DateTime.now().toIso8601String(),
        time: '${DateTime.now().hour}:${DateTime.now().minute}',
        price: _selectedService!.price,
        status: BookingStatus.pending,
        notes: 'Pickup: ${widget.pickup}, Drop: ${widget.destination}',
      );

      final booking = await _bookingRepository.createBooking(newBooking);

      await Future.delayed(const Duration(seconds: 2));

      // Simulate Driver Assigned
      await _bookingRepository.updateBookingStatus(
          booking.id, BookingStatus.confirmed);

      if (mounted) {
        Navigator.pop(context); // close dialog
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => RideTrackingScreen(
              bookingId: booking.id,
              provider: _selectedProvider!,
              pickup: widget.pickup,
              destination: widget.destination,
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        title: Text('Choose your ride', style: AppTextStyles.headingMedium),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.primaryText, size: 20),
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
                  // Fake map lines
                  Positioned.fill(
                    child: Opacity(
                      opacity: 0.2,
                      child: CustomPaint(painter: _MockMapPainter()),
                    ),
                  ),
                  // Center Marker
                  Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 16, vertical: 8),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            borderRadius: BorderRadius.circular(12),
                            boxShadow: const [
                              BoxShadow(color: Colors.black12, blurRadius: 4)
                            ],
                          ),
                          child: const Text('12 min • 4.2 km',
                              style: TextStyle(fontWeight: FontWeight.bold)),
                        ),
                        const SizedBox(height: 8),
                        const Icon(Icons.location_on,
                            color: AppColors.deepTeal, size: 40),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Selection Bottom Sheet
          Expanded(
            flex: 3,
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
              child: _isLoading
                  ? const Center(
                      child:
                          CircularProgressIndicator(color: AppColors.deepTeal))
                  : Column(
                      children: [
                        const SizedBox(height: 12),
                        Container(
                            width: 40,
                            height: 4,
                            decoration: BoxDecoration(
                                color: AppColors.border,
                                borderRadius: BorderRadius.circular(2))),
                        const SizedBox(height: 16),

                        Expanded(
                          child: _providers.isEmpty
                              ? Center(
                                  child: Column(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Icon(
                                        widget.mode.toLowerCase() == 'auto'
                                            ? Icons.electric_rickshaw
                                            : Icons.local_taxi,
                                        size: 48,
                                        color: AppColors.mutedText,
                                      ),
                                      const SizedBox(height: 12),
                                      Text(
                                        'No ${widget.mode} drivers found nearby',
                                        style: AppTextStyles.bodyMedium
                                            .copyWith(
                                                color: AppColors.mutedText),
                                      ),
                                    ],
                                  ),
                                )
                              : ListView.builder(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 24),
                                  itemCount: _providers.length,
                                  itemBuilder: (context, index) {
                                    final prov = _providers[index];
                                    final services = prov.services.isNotEmpty
                                        ? prov.services
                                        : [
                                            ServiceModel(
                                              id: 'srv_${prov.id}',
                                              name: widget.mode.toLowerCase() ==
                                                      'auto'
                                                  ? 'Auto Ride'
                                                  : 'Car Ride',
                                              price: prov.startingPrice > 0
                                                  ? prov.startingPrice.toInt()
                                                  : (widget.mode
                                                              .toLowerCase() ==
                                                          'auto'
                                                      ? 85
                                                      : 180),
                                              duration: 'Nearby',
                                              description:
                                                  widget.mode.toLowerCase() ==
                                                          'auto'
                                                      ? 'Standard auto rickshaw'
                                                      : 'Standard car ride',
                                              isActive: true,
                                            ),
                                          ];
                                    return Column(
                                      children: services.map((service) {
                                        final isSelected =
                                            _selectedProvider?.id == prov.id &&
                                                _selectedService?.id ==
                                                    service.id;
                                        return GestureDetector(
                                          onTap: () {
                                            setState(() {
                                              _selectedProvider = prov;
                                              _selectedService = service;
                                            });
                                          },
                                          child: Container(
                                            margin: const EdgeInsets.only(
                                                bottom: 16),
                                            padding: const EdgeInsets.all(16),
                                            decoration: BoxDecoration(
                                              color: isSelected
                                                  ? AppColors.deepTeal
                                                      .withValues(alpha: 0.05)
                                                  : AppColors.surface,
                                              borderRadius:
                                                  BorderRadius.circular(16),
                                              border: Border.all(
                                                color: isSelected
                                                    ? AppColors.deepTeal
                                                    : AppColors.border,
                                                width: isSelected ? 2 : 1,
                                              ),
                                            ),
                                            child: Row(
                                              children: [
                                                Icon(
                                                  widget.mode == 'auto'
                                                      ? Icons.electric_rickshaw
                                                      : Icons.local_taxi,
                                                  size: 40,
                                                  color: isSelected
                                                      ? AppColors.deepTeal
                                                      : AppColors.secondaryText,
                                                ),
                                                const SizedBox(width: 16),
                                                Expanded(
                                                  child: Column(
                                                    crossAxisAlignment:
                                                        CrossAxisAlignment
                                                            .start,
                                                    children: [
                                                      Row(
                                                        mainAxisAlignment:
                                                            MainAxisAlignment
                                                                .spaceBetween,
                                                        children: [
                                                          Text(service.name,
                                                              style: AppTextStyles
                                                                  .label
                                                                  .copyWith(
                                                                      fontWeight:
                                                                          FontWeight
                                                                              .bold,
                                                                      fontSize:
                                                                          16)),
                                                          Text(
                                                              '₹${service.price}',
                                                              style: AppTextStyles
                                                                  .label
                                                                  .copyWith(
                                                                      fontWeight:
                                                                          FontWeight
                                                                              .bold,
                                                                      fontSize:
                                                                          16)),
                                                        ],
                                                      ),
                                                      const SizedBox(height: 4),
                                                      Row(
                                                        mainAxisAlignment:
                                                            MainAxisAlignment
                                                                .spaceBetween,
                                                        children: [
                                                          Text(service.duration,
                                                              style:
                                                                  AppTextStyles
                                                                      .caption),
                                                          Text(
                                                              service
                                                                  .description,
                                                              style:
                                                                  AppTextStyles
                                                                      .caption),
                                                        ],
                                                      ),
                                                    ],
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                        );
                                      }).toList(),
                                    );
                                  },
                                ),
                        ),

                        // Payment & Confirm
                        Container(
                          padding: const EdgeInsets.all(24),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            border: Border(
                                top: BorderSide(color: AppColors.border)),
                          ),
                          child: Column(
                            children: [
                              Row(
                                children: [
                                  const Icon(Icons.money,
                                      color: AppColors.deepTeal, size: 20),
                                  const SizedBox(width: 8),
                                  Text('Cash payment',
                                      style: AppTextStyles.bodyMedium.copyWith(
                                          fontWeight: FontWeight.w500)),
                                  const Spacer(),
                                  Icon(Icons.arrow_forward_ios,
                                      size: 14, color: AppColors.mutedText),
                                ],
                              ),
                              const SizedBox(height: 16),
                              SizedBox(
                                width: double.infinity,
                                height: 56,
                                child: ElevatedButton(
                                  onPressed: _selectedProvider == null
                                      ? null
                                      : _confirmRide,
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: AppColors.deepTeal,
                                    shape: RoundedRectangleBorder(
                                        borderRadius:
                                            BorderRadius.circular(16)),
                                    elevation: 0,
                                  ),
                                  child: Text('Confirm Ride',
                                      style: AppTextStyles.button
                                          .copyWith(fontSize: 16)),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

class _MockMapPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.border
      ..strokeWidth = 12
      ..style = PaintingStyle.stroke;

    final path = Path()
      ..moveTo(0, size.height * 0.3)
      ..lineTo(size.width * 0.4, size.height * 0.3)
      ..lineTo(size.width * 0.6, size.height * 0.7)
      ..lineTo(size.width, size.height * 0.7);

    canvas.drawPath(path, paint);

    paint.color = AppColors.deepTeal;
    paint.strokeWidth = 4;
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
