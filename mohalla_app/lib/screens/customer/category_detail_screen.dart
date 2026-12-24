import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/category_model.dart';
import '../../models/provider_model.dart';
import '../../models/provider_type_model.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import '../../widgets/provider_card.dart';
import '../../services/location_service.dart';
import '../../models/location_model.dart';
import 'provider_profile_screen.dart';

class CategoryDetailScreen extends StatefulWidget {
  final CategoryModel category;
  final LocationModel? currentLocation;

  const CategoryDetailScreen(
      {super.key, required this.category, this.currentLocation});

  @override
  State<CategoryDetailScreen> createState() => _CategoryDetailScreenState();
}

class _CategoryDetailScreenState extends State<CategoryDetailScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final LocationService _locationService = LocationService();
  bool _isLoading = true;
  LocationModel? _currentLocation;
  List<ProviderTypeModel> _providerTypes = [];
  List<ProviderModel> _providers = [];
  String? _selectedProviderTypeId;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final pTypes = <ProviderTypeModel>[];
      if (widget.currentLocation != null) {
        _currentLocation = widget.currentLocation;
      } else {
        // Check if location is already granted
        final perm = await _locationService.checkPermission();
        if (perm == LocationPermissionState.granted) {
          _currentLocation = await _locationService.getCurrentLocation();
        }
      }

      final provs = await _providerRepository.getProviders(
        category: widget.category.id,
        latitude: _currentLocation?.latitude,
        longitude: _currentLocation?.longitude,
      );

      if (_currentLocation != null) {
        for (int i = 0; i < provs.length; i++) {
          if (provs[i].latitude != null && provs[i].longitude != null) {
            double dist = _locationService.calculateDistanceInMeters(
                _currentLocation!.latitude,
                _currentLocation!.longitude,
                provs[i].latitude!,
                provs[i].longitude!);
            provs[i] = provs[i].copyWith(distance: dist / 1000.0);
          }
        }
        provs.sort((a, b) => a.distance.compareTo(b.distance));
      }

      if (mounted) {
        setState(() {
          _providerTypes = pTypes;
          _providers = provs;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed to load data: $e')));
      }
    }
  }

  List<ProviderModel> get _filteredProviders {
    List<ProviderModel> list = _providers;
    if (_selectedProviderTypeId != null) {
      list = list
          .where((p) => p.providerTypeId == _selectedProviderTypeId)
          .toList();
    }
    return list;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: const Text(''),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.primaryText, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Modern Header Area
                Container(
                  width: double.infinity,
                  padding:
                      const EdgeInsets.only(left: 24, right: 24, bottom: 24),
                  decoration: BoxDecoration(
                    color: AppColors.background,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AppColors.surface,
                              shape: BoxShape.circle,
                            ),
                            child: Text(widget.category.emoji,
                                style: const TextStyle(fontSize: 24)),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Text(widget.category.name,
                                style: AppTextStyles.headingLarge),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text('Find the best experts around you.',
                          style: AppTextStyles.bodyLarge
                              .copyWith(color: AppColors.secondaryText)),
                      const SizedBox(height: 8),
                      Text('${_filteredProviders.length} providers available',
                          style: AppTextStyles.label.copyWith(
                              color: AppColors.deepTeal,
                              fontWeight: FontWeight.w600)),
                    ],
                  ),
                ),

                if (_providerTypes.isNotEmpty)
                  Container(
                    height: 48,
                    margin: const EdgeInsets.symmetric(vertical: 8),
                    child: ListView.builder(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 24),
                      itemCount: _providerTypes.length + 1,
                      itemBuilder: (context, index) {
                        if (index == 0) {
                          return _FilterChip(
                            label: 'All',
                            isSelected: _selectedProviderTypeId == null,
                            onTap: () =>
                                setState(() => _selectedProviderTypeId = null),
                          );
                        }
                        final pType = _providerTypes[index - 1];
                        return _FilterChip(
                          label: pType.name,
                          isSelected: _selectedProviderTypeId == pType.id,
                          onTap: () => setState(
                              () => _selectedProviderTypeId = pType.id),
                        );
                      },
                    ),
                  ),

                const SizedBox(height: 16),

                Expanded(
                  child: _filteredProviders.isEmpty
                      ? Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.search_off_rounded,
                                  size: 64, color: AppColors.mutedText),
                              const SizedBox(height: 16),
                              Text('No providers found',
                                  style: AppTextStyles.headingMedium),
                              const SizedBox(height: 8),
                              Text('Try another filter',
                                  style: AppTextStyles.bodyMedium),
                            ],
                          ),
                        )
                      : RefreshIndicator(
                          color: AppColors.deepTeal,
                          onRefresh: _loadData,
                          child: ListView.builder(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 24, vertical: 8),
                            itemCount: _filteredProviders.length,
                            itemBuilder: (context, index) {
                              final provider = _filteredProviders[index];
                              return ProviderCard(
                                provider: provider,
                                category: widget.category,
                                onSavedChanged: (isSaved) {
                                  setState(() {
                                    final pIndex = _providers
                                        .indexWhere((p) => p.id == provider.id);
                                    if (pIndex != -1) {
                                      _providers[pIndex] = _providers[pIndex]
                                          .copyWith(isSaved: isSaved);
                                    }
                                  });
                                },
                                onTap: () async {
                                  final updatedSaved =
                                      await Navigator.push<bool>(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => ProviderProfileScreen(
                                        provider: provider,
                                        category: widget.category,
                                      ),
                                    ),
                                  );
                                  if (updatedSaved != null &&
                                      updatedSaved != provider.isSaved) {
                                    setState(() {
                                      final pIndex = _providers.indexWhere(
                                          (p) => p.id == provider.id);
                                      if (pIndex != -1) {
                                        _providers[pIndex] = _providers[pIndex]
                                            .copyWith(isSaved: updatedSaved);
                                      }
                                    });
                                  }
                                },
                              );
                            },
                          ),
                        ),
                ),
              ],
            ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        margin: const EdgeInsets.only(right: 12),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.deepTeal : AppColors.softSurface,
          borderRadius: BorderRadius.circular(100),
          border: Border.all(
              color: isSelected ? AppColors.deepTeal : AppColors.border,
              width: 1),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                      color: AppColors.deepTeal.withOpacity(0.2),
                      blurRadius: 8,
                      offset: const Offset(0, 4))
                ]
              : [],
        ),
        alignment: Alignment.center,
        child: Text(
          label,
          style: AppTextStyles.label.copyWith(
            color: isSelected ? AppColors.surface : AppColors.primaryText,
            fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
          ),
        ),
      ),
    );
  }
}
