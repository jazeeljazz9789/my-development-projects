import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../models/location_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/category_repository.dart';
import '../../core/network/api_client.dart';
import '../../widgets/provider_card.dart';
import '../customer/provider_profile_screen.dart';

class TransportProvidersScreen extends StatefulWidget {
  final String transportType;
  final bool isEmergency;
  final LocationModel? preferredLocation;

  const TransportProvidersScreen({
    super.key,
    required this.transportType,
    this.isEmergency = false,
    this.preferredLocation,
  });

  @override
  State<TransportProvidersScreen> createState() =>
      _TransportProvidersScreenState();
}

class _TransportProvidersScreenState extends State<TransportProvidersScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);
  final TextEditingController _locationController = TextEditingController();

  bool _isLoading = true;
  List<ProviderModel> _providers = [];
  CategoryModel? _transportCategory;

  @override
  void initState() {
    super.initState();
    _locationController.text = widget.preferredLocation?.formattedAddress ??
        widget.preferredLocation?.locality ??
        'Current Location';
    _loadData();
  }

  @override
  void dispose() {
    _locationController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    try {
      final cats = await _categoryRepository.getCategories();
      _transportCategory = cats.firstWhere((c) => c.id == 'c_transport',
          orElse: () => CategoryModel(
              id: 'c_transport', name: 'Transport & Emergency', emoji: '🚑'));

      final provs = await _providerRepository.getProviders(
        category: 'c_transport',
        transportType: widget.transportType,
        latitude: widget.preferredLocation?.latitude,
        longitude: widget.preferredLocation?.longitude,
      );

      if (mounted) {
        setState(() {
          _providers = provs;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _applyFilters() {
    // If they change text, we can't do much without geocoding it first.
    // For now, location change is handled via LocationSelectionScreen.
    // We could navigate back or open search again.
  }

  String get _appBarTitle {
    switch (widget.transportType) {
      case 'car':
        return 'Car Providers';
      case 'auto':
        return 'Auto Services';
      case 'ambulance':
        return 'Ambulance Services';
      case 'bus':
        return 'Bus Services';
      default:
        return 'Transport Providers';
    }
  }

  @override
  Widget build(BuildContext context) {
    final Color mainColor =
        widget.isEmergency ? AppColors.terracotta : AppColors.deepTeal;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text(_appBarTitle,
            style: AppTextStyles.headingMedium
                .copyWith(color: AppColors.textPrimary)),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.textPrimary, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Location Search Header
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
              decoration: BoxDecoration(
                color: AppColors.surface,
                border: Border(
                    bottom: BorderSide(color: AppColors.border, width: 1)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Preferred Location',
                    style: AppTextStyles.label.copyWith(
                      color: AppColors.textSecondary,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _locationController,
                    onSubmitted: (_) => _applyFilters(),
                    decoration: InputDecoration(
                      hintText: 'Search location...',
                      prefixIcon: Icon(Icons.location_on_outlined,
                          color: mainColor, size: 22),
                      suffixIcon: IconButton(
                        icon: Icon(Icons.search_rounded,
                            color: AppColors.textSecondary),
                        onPressed: _applyFilters,
                      ),
                      filled: true,
                      fillColor: AppColors.background,
                      contentPadding: const EdgeInsets.symmetric(
                          horizontal: 20, vertical: 14),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide.none,
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(color: AppColors.border),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(color: mainColor, width: 1.5),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Provider List
            Expanded(
              child: _isLoading
                  ? Center(child: CircularProgressIndicator(color: mainColor))
                  : _providers.isEmpty
                      ? _buildEmptyState(mainColor)
                      : ListView.builder(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 24, vertical: 16),
                          itemCount: _providers.length,
                          itemBuilder: (context, index) {
                            final provider = _providers[index];
                            return ProviderCard(
                              provider: provider,
                              category: _transportCategory,
                              onSavedChanged: (isSaved) {
                                setState(() {
                                  _providers[index] = _providers[index]
                                      .copyWith(isSaved: isSaved);
                                });
                              },
                              onTap: () async {
                                final updatedSaved = await Navigator.push<bool>(
                                  context,
                                  MaterialPageRoute(
                                    builder: (_) => ProviderProfileScreen(
                                      provider: provider,
                                      category: _transportCategory,
                                    ),
                                  ),
                                );
                                if (updatedSaved != null &&
                                    updatedSaved != provider.isSaved) {
                                  setState(() {
                                    _providers[index] = _providers[index]
                                        .copyWith(isSaved: updatedSaved);
                                  });
                                }
                              },
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState(Color mainColor) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.location_off_rounded,
              size: 64, color: AppColors.textSecondary.withOpacity(0.5)),
          const SizedBox(height: 16),
          Text('No transport services', style: AppTextStyles.headingMedium),
          const SizedBox(height: 8),
          Text('available in this area.',
              style: AppTextStyles.bodyMedium
                  .copyWith(color: AppColors.textSecondary)),
          const SizedBox(height: 24),
          OutlinedButton(
            onPressed: () {
              Navigator.pop(context);
            },
            style: OutlinedButton.styleFrom(
              foregroundColor: mainColor,
              side: BorderSide(color: mainColor),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Change Transport Type'),
          ),
        ],
      ),
    );
  }
}
