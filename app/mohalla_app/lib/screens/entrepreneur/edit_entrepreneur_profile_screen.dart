import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/category_repository.dart';
import '../../core/network/api_client.dart';
import '../../services/location_service.dart';
import '../../models/location_model.dart';
import '../location/location_search_screen.dart';

class EditEntrepreneurProfileScreen extends StatefulWidget {
  final ProviderModel provider;

  const EditEntrepreneurProfileScreen({super.key, required this.provider});

  @override
  State<EditEntrepreneurProfileScreen> createState() =>
      _EditEntrepreneurProfileScreenState();
}

class _EditEntrepreneurProfileScreenState
    extends State<EditEntrepreneurProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);
  bool _isSaving = false;
  bool _whatsappEnabled = false;

  List<CategoryModel> _categories = [];
  String? _selectedCategoryId;
  bool _isLoadingCategories = false;

  late TextEditingController _businessNameController;
  late TextEditingController _ownerNameController;
  late TextEditingController _descController;
  late TextEditingController _phoneController;
  late TextEditingController _locationController;
  late TextEditingController _radiusController;

  double? _latitude;
  double? _longitude;
  String? _transportType;

  final List<String> _transportTypes = ['car', 'auto', 'ambulance', 'bus'];

  @override
  void initState() {
    super.initState();
    _businessNameController =
        TextEditingController(text: widget.provider.businessName);
    _ownerNameController =
        TextEditingController(text: widget.provider.ownerName);
    _descController = TextEditingController(text: widget.provider.description);
    _phoneController = TextEditingController(text: widget.provider.phone ?? '');
    _whatsappEnabled = widget.provider.whatsappEnabled;
    _locationController =
        TextEditingController(text: widget.provider.location ?? '');
    _radiusController = TextEditingController(
        text: widget.provider.serviceRadiusKm?.toString() ?? '10');

    _latitude = widget.provider.latitude;
    _longitude = widget.provider.longitude;
    _transportType = widget.provider.transportType;
    if (_transportType != null && !_transportTypes.contains(_transportType)) {
      _transportTypes.add(_transportType!);
    }
    _selectedCategoryId = widget.provider.categoryId.isNotEmpty
        ? widget.provider.categoryId
        : null;
    _loadCategories();
  }

  Future<void> _loadCategories() async {
    setState(() => _isLoadingCategories = true);
    try {
      final cats = await _categoryRepository.getCategories();
      if (mounted) {
        setState(() {
          _categories = cats.where((c) => c.active ?? true).toList();
          _isLoadingCategories = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _isLoadingCategories = false);
    }
  }

  @override
  void dispose() {
    _businessNameController.dispose();
    _ownerNameController.dispose();
    _descController.dispose();
    _phoneController.dispose();
    _locationController.dispose();
    _radiusController.dispose();
    super.dispose();
  }

  void _saveProfile() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isSaving = true);
      try {
        final updatedProvider = widget.provider.copyWith(
          businessName: _businessNameController.text.trim(),
          ownerName: _ownerNameController.text.trim(),
          categoryId: _selectedCategoryId,
          description: _descController.text.trim(),
          phone: _phoneController.text.trim(),
          whatsappEnabled: _whatsappEnabled,
          location: _locationController.text.trim(),
          latitude: _latitude,
          longitude: _longitude,
          serviceRadiusKm: double.tryParse(_radiusController.text.trim()),
          transportType: _transportType,
        );

        await _providerRepository.updateProviderProfile(updatedProvider);

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Profile updated successfully!')));
          Navigator.pop(context, true);
        }
      } catch (e) {
        if (mounted) {
          setState(() => _isSaving = false);
          ScaffoldMessenger.of(context)
              .showSnackBar(SnackBar(content: Text('Failed to update: $e')));
        }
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
        title: Text('Edit Profile', style: AppTextStyles.headingMedium),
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
              Text('Business Name',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _businessNameController,
                style: AppTextStyles.bodyMedium,
                decoration: _inputDecoration('e.g. Kavitha Home Services'),
                validator: (val) =>
                    val == null || val.trim().isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 24),
              Text('Business Category',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              _isLoadingCategories
                  ? const Padding(
                      padding: EdgeInsets.symmetric(vertical: 12.0),
                      child: LinearProgressIndicator(color: AppColors.deepTeal),
                    )
                  : DropdownButtonFormField<String>(
                      value: _selectedCategoryId,
                      decoration: _inputDecoration('Select Category'),
                      style: AppTextStyles.bodyMedium,
                      dropdownColor: AppColors.surface,
                      items: _categories
                          .map((c) => DropdownMenuItem(
                                value: c.id,
                                child: Text('${c.emoji}  ${c.name}',
                                    style: AppTextStyles.bodyMedium.copyWith(
                                        color: AppColors.textPrimary)),
                              ))
                          .toList(),
                      validator: (val) => val == null || val.trim().isEmpty
                          ? 'Category is required'
                          : null,
                      onChanged: (val) {
                        setState(() {
                          _selectedCategoryId = val;
                        });
                      },
                    ),
              const SizedBox(height: 24),
              Text('Owner Name',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _ownerNameController,
                style: AppTextStyles.bodyMedium,
                decoration: _inputDecoration('e.g. Kavitha M.'),
                validator: (val) =>
                    val == null || val.trim().isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 24),
              Text('Business Description',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _descController,
                maxLines: 4,
                style: AppTextStyles.bodyMedium,
                decoration: _inputDecoration('Describe your business...'),
                validator: (val) =>
                    val == null || val.trim().isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 24),
              Text('Phone Number (for Calls)',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _phoneController,
                style: AppTextStyles.bodyMedium,
                keyboardType: TextInputType.phone,
                decoration: _inputDecoration('+91 98765 43210'),
              ),
              const SizedBox(height: 12),
              CheckboxListTile(
                title: const Text(
                    'Do you want to share this number for WhatsApp contact?'),
                value: _whatsappEnabled,
                onChanged: (val) {
                  setState(() {
                    _whatsappEnabled = val ?? false;
                  });
                },
                controlAffinity: ListTileControlAffinity.leading,
                contentPadding: EdgeInsets.zero,
                activeColor: AppColors.deepTeal,
              ),
              const SizedBox(height: 24),
              Text('Primary Location',
                  style: AppTextStyles.label
                      .copyWith(color: AppColors.textSecondary)),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _locationController,
                      style: AppTextStyles.bodyMedium,
                      decoration: _inputDecoration('e.g. Anna Nagar, Chennai'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.my_location,
                        color: AppColors.deepTeal),
                    onPressed: () async {
                      final loc = await LocationService().getCurrentLocation();
                      if (loc != null) {
                        setState(() {
                          _locationController.text = loc.formattedAddress ??
                              loc.locality ??
                              'Current Location';
                          _latitude = loc.latitude;
                          _longitude = loc.longitude;
                        });
                      }
                    },
                  ),
                  IconButton(
                    icon: const Icon(Icons.search, color: AppColors.deepTeal),
                    onPressed: () async {
                      final loc = await Navigator.push<LocationModel>(
                        context,
                        MaterialPageRoute(
                            builder: (_) => const LocationSearchScreen()),
                      );
                      if (loc != null) {
                        setState(() {
                          _locationController.text = loc.formattedAddress ??
                              loc.locality ??
                              'Selected Location';
                          _latitude = loc.latitude;
                          _longitude = loc.longitude;
                        });
                      }
                    },
                  ),
                ],
              ),
              if (_latitude != null && _longitude != null)
                Padding(
                  padding: const EdgeInsets.only(top: 8.0),
                  child: Text('Coordinates saved.',
                      style: AppTextStyles.bodySmall
                          .copyWith(color: Colors.green)),
                ),
              if (_selectedCategoryId == 'c_transport') ...[
                const SizedBox(height: 24),
                Text('Transport Type',
                    style: AppTextStyles.label
                        .copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: _transportType,
                  decoration: _inputDecoration('Select Transport Type'),
                  style: AppTextStyles.bodyMedium,
                  dropdownColor: AppColors.surface,
                  items: _transportTypes
                      .map((t) => DropdownMenuItem(
                          value: t, child: Text(t.toUpperCase())))
                      .toList(),
                  onChanged: (val) {
                    setState(() {
                      _transportType = val;
                    });
                  },
                ),
                const SizedBox(height: 24),
                Text('Service Radius (km)',
                    style: AppTextStyles.label
                        .copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _radiusController,
                  style: AppTextStyles.bodyMedium,
                  keyboardType: TextInputType.number,
                  decoration: _inputDecoration('e.g. 10'),
                ),
              ],
              const SizedBox(height: 48),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _isSaving ? null : _saveProfile,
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
                      : Text('Save Changes',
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
