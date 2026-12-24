import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/service_model.dart';
import '../../repositories/service_repository.dart';
import '../../core/network/api_client.dart';

class AddServiceScreen extends StatefulWidget {
  final ServiceModel? serviceToEdit;
  final String providerId;

  const AddServiceScreen(
      {super.key, required this.providerId, this.serviceToEdit});

  @override
  State<AddServiceScreen> createState() => _AddServiceScreenState();
}

class _AddServiceScreenState extends State<AddServiceScreen> {
  final _formKey = GlobalKey<FormState>();
  final ServiceRepository _serviceRepository = ApiServiceRepository(apiClient);
  bool _isSaving = false;

  late TextEditingController _nameController;
  late TextEditingController _descController;
  late TextEditingController _priceController;
  String _selectedDuration = '60 minutes';

  final List<String> _durations = [
    '30 minutes',
    '45 minutes',
    '60 minutes',
    '90 minutes',
    '120 minutes',
    '3 hours',
  ];

  @override
  void initState() {
    super.initState();
    _nameController =
        TextEditingController(text: widget.serviceToEdit?.name ?? '');
    _descController =
        TextEditingController(text: widget.serviceToEdit?.description ?? '');
    _priceController = TextEditingController(
        text: widget.serviceToEdit != null
            ? widget.serviceToEdit!.price.toString()
            : '');
    if (widget.serviceToEdit != null) {
      _selectedDuration = widget.serviceToEdit!.duration;
      if (!_durations.contains(_selectedDuration)) {
        _durations.add(_selectedDuration);
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _descController.dispose();
    _priceController.dispose();
    super.dispose();
  }

  void _saveService() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isSaving = true);
      try {
        final s = ServiceModel(
          id: widget.serviceToEdit?.id ?? '',
          name: _nameController.text.trim(),
          description: _descController.text.trim(),
          price: int.parse(_priceController.text.trim()),
          duration: _selectedDuration,
          isActive: widget.serviceToEdit?.isActive ?? true,
        );

        // Create service with actual provider ID
        if (widget.serviceToEdit == null) {
          await _serviceRepository.createService(widget.providerId, s);
        } else {
          await _serviceRepository.updateService(s.id, s);
        }

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
                content: Text(widget.serviceToEdit == null
                    ? 'Service added successfully!'
                    : 'Service updated successfully!')),
          );
          Navigator.pop(context, true);
        }
      } catch (e) {
        if (mounted) {
          setState(() => _isSaving = false);
          ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Failed to save service: $e')));
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEditing = widget.serviceToEdit != null;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text(isEditing ? 'Edit Service' : 'Add Service',
            style: AppTextStyles.headingMedium),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_rounded,
              color: AppColors.primaryText),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Service Name',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _nameController,
                decoration: _inputDecoration('e.g. AC Repair, Chocolate Cake'),
                style: AppTextStyles.bodyMedium,
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'Please enter a service name'
                    : null,
              ),
              const SizedBox(height: 24),
              Text('Description',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _descController,
                maxLines: 3,
                style: AppTextStyles.bodyMedium,
                decoration: _inputDecoration('Describe what is included...'),
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'Please enter a description'
                    : null,
              ),
              const SizedBox(height: 24),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Price (₹)',
                            style: AppTextStyles.label
                                .copyWith(color: AppColors.textSecondary)),
                        const SizedBox(height: 8),
                        TextFormField(
                          controller: _priceController,
                          keyboardType: TextInputType.number,
                          style: AppTextStyles.bodyMedium,
                          decoration: _inputDecoration('0'),
                          validator: (val) {
                            if (val == null || val.trim().isEmpty)
                              return 'Required';
                            if (int.tryParse(val) == null) return 'Invalid';
                            return null;
                          },
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Duration',
                            style: AppTextStyles.label
                                .copyWith(color: AppColors.textSecondary)),
                        const SizedBox(height: 8),
                        DropdownButtonFormField<String>(
                          value: _selectedDuration,
                          decoration: _inputDecoration('Select'),
                          style: AppTextStyles.bodyMedium,
                          dropdownColor: AppColors.surface,
                          items: _durations
                              .map((d) =>
                                  DropdownMenuItem(value: d, child: Text(d)))
                              .toList(),
                          onChanged: (val) {
                            if (val != null)
                              setState(() => _selectedDuration = val);
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 48),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _isSaving ? null : _saveService,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.deepTeal,
                    foregroundColor: Colors.white,
                    disabledBackgroundColor:
                        AppColors.deepTeal.withOpacity(0.6),
                    padding: const EdgeInsets.symmetric(vertical: 18),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16)),
                  ),
                  child: _isSaving
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : Text(isEditing ? 'Save Changes' : 'Add Service',
                          style: AppTextStyles.button
                              .copyWith(color: Colors.white)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String hint) {
    return InputDecoration(
      hintText: hint,
      hintStyle: AppTextStyles.bodyMedium.copyWith(color: AppColors.mutedText),
      filled: true,
      fillColor: AppColors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(color: AppColors.border)),
      enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(color: AppColors.border)),
      focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: AppColors.deepTeal)),
    );
  }
}
