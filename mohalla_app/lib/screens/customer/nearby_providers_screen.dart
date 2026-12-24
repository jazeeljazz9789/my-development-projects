import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../models/location_model.dart';
import '../../repositories/category_repository.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import '../../services/location_service.dart';
import '../../widgets/provider_card.dart';
import 'provider_profile_screen.dart';

class NearbyProvidersScreen extends StatefulWidget {
  final LocationModel currentLocation;

  const NearbyProvidersScreen({
    super.key,
    required this.currentLocation,
  });

  @override
  State<NearbyProvidersScreen> createState() => _NearbyProvidersScreenState();
}

class _NearbyProvidersScreenState extends State<NearbyProvidersScreen> {
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final LocationService _locationService = LocationService();
  final MapController _mapController = MapController();

  bool _isLoading = true;
  bool _isMapView = false;
  double _distanceFilter = 5.0; // km

  List<ProviderModel> _allProviders = [];
  List<ProviderModel> _filteredProviders = [];
  List<CategoryModel> _categories = [];

  @override
  void initState() {
    super.initState();
    _loadAndSortData();
  }

  Future<void> _loadAndSortData() async {
    try {
      final cats = await _categoryRepository.getCategories();
      final provs = await _providerRepository.getProviders();

      // Sort and filter by actual distance
      List<ProviderModel> processed = provs.map((p) {
        if (p.latitude != null && p.longitude != null) {
          double distMeters = _locationService.calculateDistanceInMeters(
            widget.currentLocation.latitude,
            widget.currentLocation.longitude,
            p.latitude!,
            p.longitude!,
          );
          return p.copyWith(distance: distMeters / 1000.0);
        }
        return p;
      }).toList();

      processed.sort((a, b) => a.distance.compareTo(b.distance));

      if (mounted) {
        setState(() {
          _categories = cats;
          _allProviders = processed;
          _isLoading = false;
          _applyFilters();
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

  void _applyFilters() {
    setState(() {
      _filteredProviders =
          _allProviders.where((p) => p.distance <= _distanceFilter).toList();
    });
  }

  void _recenterMap() {
    _mapController.move(
      LatLng(widget.currentLocation.latitude, widget.currentLocation.longitude),
      14.0,
    );
  }

  void _updateProviderSavedStatus(String providerId, bool isSaved) {
    setState(() {
      final fIndex = _filteredProviders.indexWhere((p) => p.id == providerId);
      if (fIndex != -1) {
        _filteredProviders[fIndex] =
            _filteredProviders[fIndex].copyWith(isSaved: isSaved);
      }
      final aIndex = _allProviders.indexWhere((p) => p.id == providerId);
      if (aIndex != -1) {
        _allProviders[aIndex] =
            _allProviders[aIndex].copyWith(isSaved: isSaved);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Nearby Services', style: AppTextStyles.headingMedium),
            Text(
              '${_filteredProviders.length} providers near ${widget.currentLocation.locality ?? "you"}',
              style: AppTextStyles.caption
                  .copyWith(color: AppColors.secondaryText),
            ),
          ],
        ),
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              color: AppColors.primaryText, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
        actions: [
          IconButton(
            icon: Icon(
                _isMapView
                    ? Icons.format_list_bulleted_rounded
                    : Icons.map_rounded,
                color: AppColors.deepTeal),
            onPressed: () {
              setState(() => _isMapView = !_isMapView);
            },
          ),
        ],
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : Column(
              children: [
                // Filter bar
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    border: Border(
                        bottom: BorderSide(color: AppColors.border, width: 1)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.tune_rounded,
                          size: 20, color: AppColors.deepTeal),
                      const SizedBox(width: 12),
                      Text('Distance:',
                          style: AppTextStyles.label
                              .copyWith(color: AppColors.secondaryText)),
                      const SizedBox(width: 12),
                      Expanded(
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<double>(
                            value: _distanceFilter,
                            isDense: true,
                            icon: const Icon(Icons.keyboard_arrow_down_rounded,
                                color: AppColors.deepTeal),
                            items: [2.0, 5.0, 10.0, 20.0, 50.0].map((dist) {
                              return DropdownMenuItem(
                                value: dist,
                                child: Text('Up to ${dist.toInt()} km',
                                    style: AppTextStyles.bodyMedium
                                        .copyWith(fontWeight: FontWeight.w500)),
                              );
                            }).toList(),
                            onChanged: (val) {
                              if (val != null) {
                                _distanceFilter = val;
                                _applyFilters();
                              }
                            },
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                // Content (Map or List)
                Expanded(
                  child: _isMapView
                      ? Stack(
                          children: [
                            FlutterMap(
                              mapController: _mapController,
                              options: MapOptions(
                                initialCenter: LatLng(
                                    widget.currentLocation.latitude,
                                    widget.currentLocation.longitude),
                                initialZoom: 14.0,
                              ),
                              children: [
                                TileLayer(
                                  urlTemplate:
                                      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                                  userAgentPackageName:
                                      'com.example.mohalla_app',
                                ),
                                CircleLayer(
                                  circles: [
                                    CircleMarker(
                                      point: LatLng(
                                          widget.currentLocation.latitude,
                                          widget.currentLocation.longitude),
                                      color:
                                          AppColors.deepTeal.withOpacity(0.15),
                                      borderColor:
                                          AppColors.deepTeal.withOpacity(0.5),
                                      borderStrokeWidth: 2,
                                      useRadiusInMeter: true,
                                      radius: _distanceFilter * 1000,
                                    ),
                                  ],
                                ),
                                MarkerLayer(
                                  markers: [
                                    // User Location
                                    Marker(
                                      point: LatLng(
                                          widget.currentLocation.latitude,
                                          widget.currentLocation.longitude),
                                      width: 60,
                                      height: 60,
                                      child: const Icon(Icons.my_location,
                                          color: AppColors.deepTeal, size: 30),
                                    ),
                                    // Provider Locations
                                    ..._filteredProviders
                                        .where((p) =>
                                            p.latitude != null &&
                                            p.longitude != null)
                                        .map((p) {
                                      final cat = p.category ??
                                          _categories
                                              .where(
                                                  (c) => c.id == p.categoryId)
                                              .firstOrNull;
                                      return Marker(
                                        point:
                                            LatLng(p.latitude!, p.longitude!),
                                        width: 40,
                                        height: 40,
                                        child: GestureDetector(
                                          onTap: () async {
                                            final updatedSaved =
                                                await Navigator.push<bool>(
                                              context,
                                              MaterialPageRoute(
                                                builder: (_) =>
                                                    ProviderProfileScreen(
                                                  provider: p,
                                                  category: cat,
                                                ),
                                              ),
                                            );
                                            if (updatedSaved != null &&
                                                updatedSaved != p.isSaved) {
                                              _updateProviderSavedStatus(
                                                  p.id, updatedSaved);
                                            }
                                          },
                                          child: Container(
                                            decoration: BoxDecoration(
                                              color: AppColors.terracotta,
                                              shape: BoxShape.circle,
                                              border: Border.all(
                                                  color: AppColors.surface,
                                                  width: 2),
                                              boxShadow: const [
                                                BoxShadow(
                                                    color: Colors.black26,
                                                    blurRadius: 4)
                                              ],
                                            ),
                                            child: Center(
                                              child: Text(
                                                cat?.emoji ?? '📍',
                                                style: const TextStyle(
                                                    fontSize: 16),
                                              ),
                                            ),
                                          ),
                                        ),
                                      );
                                    }),
                                  ],
                                ),
                              ],
                            ),
                            // Recenter button
                            Positioned(
                              bottom: 24,
                              right: 24,
                              child: FloatingActionButton(
                                backgroundColor: AppColors.surface,
                                foregroundColor: AppColors.deepTeal,
                                onPressed: _recenterMap,
                                child: const Icon(Icons.my_location),
                              ),
                            ),
                          ],
                        )
                      : _filteredProviders.isEmpty
                          ? Center(
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.location_off_rounded,
                                      size: 64, color: AppColors.mutedText),
                                  const SizedBox(height: 16),
                                  Text('No providers nearby',
                                      style: AppTextStyles.headingMedium),
                                  const SizedBox(height: 8),
                                  Text('Try increasing your search distance',
                                      style: AppTextStyles.bodyMedium),
                                ],
                              ),
                            )
                          : ListView.builder(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 24, vertical: 16),
                              itemCount: _filteredProviders.length,
                              itemBuilder: (context, index) {
                                final provider = _filteredProviders[index];
                                final cat = provider.category ??
                                    _categories
                                        .where(
                                            (c) => c.id == provider.categoryId)
                                        .firstOrNull;
                                return ProviderCard(
                                  provider: provider,
                                  category: cat,
                                  onSavedChanged: (isSaved) {
                                    _updateProviderSavedStatus(
                                        provider.id, isSaved);
                                  },
                                  onTap: () async {
                                    final updatedSaved =
                                        await Navigator.push<bool>(
                                      context,
                                      MaterialPageRoute(
                                        builder: (_) => ProviderProfileScreen(
                                          provider: provider,
                                          category: cat,
                                        ),
                                      ),
                                    );
                                    if (updatedSaved != null &&
                                        updatedSaved != provider.isSaved) {
                                      _updateProviderSavedStatus(
                                          provider.id, updatedSaved);
                                    }
                                  },
                                );
                              },
                            ),
                ),
              ],
            ),
    );
  }
}
