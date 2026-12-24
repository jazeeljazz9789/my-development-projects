import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/service_model.dart';
import '../../models/booking_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/booking_repository.dart';
import '../../core/network/api_client.dart';
import 'ambulance_tracking_screen.dart';

class AmbulanceScreen extends StatefulWidget {
  const AmbulanceScreen({super.key});

  @override
  State<AmbulanceScreen> createState() => _AmbulanceScreenState();
}

class _AmbulanceScreenState extends State<AmbulanceScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final BookingRepository _bookingRepository = ApiBookingRepository(apiClient);
  bool _isLoading = true;
  List<ProviderModel> _ambulances = [];
  ProviderModel? _selectedAmbulance;
  ServiceModel? _selectedService;

  final TextEditingController _pickupController =
      TextEditingController(text: 'Current Location');
  final TextEditingController _destinationController = TextEditingController();
  final TextEditingController _notesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadAmbulances();
  }

  @override
  void dispose() {
    _pickupController.dispose();
    _destinationController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _loadAmbulances() async {
    try {
      final ambs = await _providerRepository.getProviders(
        category: 'c_transport',
        transportType: 'ambulance',
      );
      if (mounted) {
        setState(() {
          _ambulances = ambs;
          if (_ambulances.isNotEmpty) {
            _selectedAmbulance = _ambulances.first;
            if (_selectedAmbulance!.services.isNotEmpty) {
              _selectedService = _selectedAmbulance!.services.first;
            } else {
              _selectedService = ServiceModel(
                id: 'srv_${_selectedAmbulance!.id}',
                name: 'Emergency Ambulance',
                price: _selectedAmbulance!.startingPrice > 0
                    ? _selectedAmbulance!.startingPrice.toInt()
                    : 500,
                duration: 'Immediate',
                description: 'Emergency medical transport with life support',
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

  Future<void> _requestAmbulance() async {
    if (_destinationController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please enter destination/hospital')));
      return;
    }
    if (_selectedAmbulance == null || _selectedService == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text('No ambulance available in this area right now.')));
      return;
    }

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => AlertDialog(
        backgroundColor: AppColors.surface,
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(color: AppColors.terracotta),
            SizedBox(height: 24),
            Text('Finding nearby ambulance...',
                style: TextStyle(fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );

    try {
      final newBooking = BookingModel(
        id: '',
        customerId: 'u1',
        providerId: _selectedAmbulance!.id,
        serviceId: _selectedService!.id,
        serviceName: _selectedService!.name,
        date: DateTime.now().toIso8601String(),
        time: '${DateTime.now().hour}:${DateTime.now().minute}',
        price: _selectedService!.price,
        status: BookingStatus.pending,
        notes:
            'Pickup: ${_pickupController.text}, Drop: ${_destinationController.text}\nNotes: ${_notesController.text}',
      );

      final booking = await _bookingRepository.createBooking(newBooking);

      await Future.delayed(const Duration(seconds: 2));
      await _bookingRepository.updateBookingStatus(
          booking.id, BookingStatus.confirmed);

      if (mounted) {
        Navigator.pop(context); // dialog
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => AmbulanceTrackingScreen(
              bookingId: booking.id,
              provider: _selectedAmbulance!,
              service: _selectedService!,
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
        backgroundColor: AppColors.terracotta,
        elevation: 0,
        title: Text('Emergency Transport',
            style:
                AppTextStyles.headingMedium.copyWith(color: AppColors.surface)),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              color: Colors.white, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.terracotta))
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Warning Box
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.terracotta.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                          color: AppColors.terracotta.withValues(alpha: 0.3)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.info_outline,
                            color: AppColors.terracotta),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'For life-threatening emergencies, contact your local official emergency services (108).',
                            style: AppTextStyles.caption.copyWith(
                                color: AppColors.terracotta,
                                fontWeight: FontWeight.w600),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 24),

                  // Form
                  _buildFieldLabel('Pickup Location'),
                  _buildTextField(_pickupController, Icons.location_on,
                      'Where is the patient?'),

                  const SizedBox(height: 16),
                  _buildFieldLabel('Hospital / Destination'),
                  _buildTextField(_destinationController, Icons.local_hospital,
                      'Where should they go?'),

                  const SizedBox(height: 16),
                  _buildFieldLabel('Patient Notes (Optional)'),
                  _buildTextField(_notesController, Icons.note,
                      'e.g., Needs oxygen, cannot walk...'),

                  const SizedBox(height: 32),
                  Text('Select Ambulance Type',
                      style: AppTextStyles.headingSmall),
                  const SizedBox(height: 16),

                  if (_ambulances.isEmpty)
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: Center(
                        child: Text(
                          'No ambulance providers available in this area.',
                          style: AppTextStyles.bodyMedium
                              .copyWith(color: AppColors.mutedText),
                          textAlign: TextAlign.center,
                        ),
                      ),
                    )
                  else ...[
                    ...((_ambulances.first.services.isNotEmpty
                            ? _ambulances.first.services
                            : [
                                ServiceModel(
                                  id: 'srv_${_ambulances.first.id}',
                                  name: 'Emergency Ambulance',
                                  price: _ambulances.first.startingPrice > 0
                                      ? _ambulances.first.startingPrice.toInt()
                                      : 500,
                                  duration: 'Immediate',
                                  description:
                                      'Emergency medical transport with life support',
                                  isActive: true,
                                )
                              ]))
                        .map((service) {
                      final isSelected = _selectedService?.id == service.id;
                      return GestureDetector(
                        onTap: () => setState(() => _selectedService = service),
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: isSelected
                                ? AppColors.terracotta.withValues(alpha: 0.1)
                                : AppColors.surface,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isSelected
                                  ? AppColors.terracotta
                                  : AppColors.border,
                              width: isSelected ? 2 : 1,
                            ),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.medical_services,
                                  color: isSelected
                                      ? AppColors.terracotta
                                      : AppColors.secondaryText),
                              const SizedBox(width: 16),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(service.name,
                                        style: AppTextStyles.label.copyWith(
                                            fontWeight: FontWeight.bold)),
                                    const SizedBox(height: 4),
                                    Text(service.description,
                                        style: AppTextStyles.caption),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }),
                  ],

                  const SizedBox(height: 40),

                  SizedBox(
                    width: double.infinity,
                    height: 56,
                    child: ElevatedButton(
                      onPressed: _requestAmbulance,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.terracotta,
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                        elevation: 0,
                      ),
                      child: Text('REQUEST AMBULANCE',
                          style: AppTextStyles.button.copyWith(
                              fontSize: 16,
                              color: Colors.white,
                              fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildFieldLabel(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0, left: 4),
      child: Text(text,
          style: AppTextStyles.label.copyWith(fontWeight: FontWeight.w600)),
    );
  }

  Widget _buildTextField(
      TextEditingController controller, IconData icon, String hint) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: TextField(
        controller: controller,
        style: AppTextStyles.bodyLarge,
        decoration: InputDecoration(
          hintText: hint,
          hintStyle:
              AppTextStyles.bodyMedium.copyWith(color: AppColors.mutedText),
          prefixIcon: Icon(icon, color: AppColors.secondaryText, size: 20),
          border: InputBorder.none,
          contentPadding:
              const EdgeInsets.symmetric(vertical: 16, horizontal: 16),
        ),
      ),
    );
  }
}
