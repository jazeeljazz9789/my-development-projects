import 'dart:async';
import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/category_model.dart';
import '../../models/provider_model.dart';
import '../../repositories/category_repository.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import '../../services/auth_service.dart';
import '../../navigation/app_router.dart';
import '../../widgets/category_card.dart';
import '../../widgets/provider_card.dart';
import '../../services/location_service.dart';
import '../../models/location_model.dart';
import '../location/location_permission_screen.dart';
import 'categories_screen.dart';
import 'category_detail_screen.dart';
import 'nearby_providers_screen.dart';
import 'provider_profile_screen.dart';
import 'customer_profile_screen.dart';
import '../transport/transport_type_selection_screen.dart';
import '../transport/transport_providers_screen.dart';
import '../location/location_selection_screen.dart';

class CustomerHomeScreen extends StatefulWidget {
  const CustomerHomeScreen({super.key});

  @override
  State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen>
    with WidgetsBindingObserver {
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final LocationService _locationService = LocationService();
  bool _isLoading = true;
  LocationModel? _currentLocation;
  List<CategoryModel> _categories = [];
  List<ProviderModel> _providers = [];
  Map<String, String?>? _user;
  bool _hasShownLocationDialog = false;

  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  bool _isSearching = false;
  List<ProviderModel> _searchResults = [];
  Timer? _debounceTimer;

  void _tryShowLocationDialog() {
    if (!mounted || _hasShownLocationDialog) return;

    final route = ModalRoute.of(context);
    if (route != null && route.isCurrent) {
      _hasShownLocationDialog = true;
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (BuildContext context) {
          return AlertDialog(
            title: const Text('Turn on location'),
            content: const Text(
                'Mohalla uses your location to show nearby services and providers.'),
            actions: <Widget>[
              TextButton(
                onPressed: () {
                  Navigator.of(context).pop();
                },
                child: const Text('Not now'),
              ),
              ElevatedButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  _locationService.openLocationSettings();
                },
                child: const Text('Turn on Location'),
              ),
            ],
          );
        },
      );
    } else {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        _tryShowLocationDialog();
      });
    }
  }

  void _showLocationDialogIfNeeded() {
    if (_hasShownLocationDialog || !mounted) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _tryShowLocationDialog();
    });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _loadData();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _searchController.dispose();
    _debounceTimer?.cancel();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _checkLocationOnResume();
    }
  }

  Future<void> _checkLocationOnResume() async {
    final perm = await _locationService.checkPermission();
    if (perm == LocationPermissionState.granted) {
      if (mounted) {
        setState(() => _isLoading = true);
      }
      _currentLocation =
          await _locationService.getCurrentLocation(forceRefresh: true);
      if (_currentLocation != null) {
        final provs = await _providerRepository.getProviders(
          latitude: _currentLocation?.latitude,
          longitude: _currentLocation?.longitude,
        );
        _sortProviders(provs);
        if (mounted) {
          setState(() {
            _providers = provs;
            _isLoading = false;
          });
        }
      } else {
        if (mounted) setState(() => _isLoading = false);
      }
    } else if (perm == LocationPermissionState.serviceDisabled) {
      _showLocationDialogIfNeeded();
    }
  }

  Future<void> _loadData() async {
    try {
      debugPrint('[MOHALLA] _loadData: starting...');

      // Auth Guard
      final authService = AuthService(apiClient);
      final user = await authService.restoreSession();
      if (user == null) {
        if (mounted) {
          Navigator.pushNamedAndRemoveUntil(
              context, AppRouter.roleSelection, (route) => false);
        }
        return;
      }
      _user = user;

      final cats = await _categoryRepository.getCategories();
      debugPrint('[MOHALLA] _loadData: got ${cats.length} categories');
      // Check if location is already granted
      final perm = await _locationService.checkPermission();
      debugPrint('[MOHALLA] _loadData: location perm = $perm');
      if (perm == LocationPermissionState.granted) {
        _currentLocation =
            await _locationService.getCurrentLocation(forceRefresh: true);
      }

      // If device GPS is unavailable or timed out, attempt to resolve from user's saved profile location
      if (_currentLocation == null &&
          _user?['location'] != null &&
          _user!['location']!.isNotEmpty) {
        try {
          final resolved =
              await _locationService.searchLocation(_user!['location']!);
          if (resolved.isNotEmpty) {
            _currentLocation = resolved.first;
            _locationService.setCurrentLocation(_currentLocation!);
            debugPrint(
                '[MOHALLA] Resolved location from user profile: ${_currentLocation?.formattedAddress}');
          }
        } catch (e) {
          debugPrint(
              '[MOHALLA] Error resolving location from user profile: $e');
        }
      }

      final provs = await _providerRepository.getProviders(
        latitude: _currentLocation?.latitude,
        longitude: _currentLocation?.longitude,
      );
      debugPrint('[MOHALLA] _loadData: got ${provs.length} providers');

      _sortProviders(provs);

      if (mounted) {
        setState(() {
          _categories = cats;
          _providers = provs;
          _isLoading = false;
        });
        debugPrint(
            '[MOHALLA] _loadData: setState done, ${_categories.length} categories set');

        if (perm == LocationPermissionState.serviceDisabled) {
          _showLocationDialogIfNeeded();
        }
      }
    } catch (e, stackTrace) {
      debugPrint('[MOHALLA] _loadData ERROR: $e');
      debugPrint('[MOHALLA] _loadData STACK: $stackTrace');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed to load data: $e')));
      }
    }
  }

  void _onSearchChanged(String query) {
    setState(() {
      _searchQuery = query;
    });
    _debounceTimer?.cancel();
    final trimmed = query.trim();
    if (trimmed.isEmpty) {
      setState(() {
        _isSearching = false;
        _searchResults = [];
      });
      return;
    }

    _debounceTimer = Timer(const Duration(milliseconds: 300), () {
      _performSearch(trimmed);
    });
  }

  Future<void> _performSearch(String query) async {
    setState(() => _isSearching = true);
    try {
      final results = await _providerRepository.getProviders(
        search: query,
        latitude: _currentLocation?.latitude,
        longitude: _currentLocation?.longitude,
      );
      _sortProviders(results);
      if (mounted && _searchQuery.trim() == query) {
        setState(() {
          _searchResults = results;
          _isSearching = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isSearching = false);
      }
    }
  }

  void _clearSearch() {
    _searchController.clear();
    _debounceTimer?.cancel();
    setState(() {
      _searchQuery = '';
      _isSearching = false;
      _searchResults = [];
    });
  }

  void _updateProviderSavedStatus(String providerId, bool isSaved) {
    setState(() {
      final pIndex = _providers.indexWhere((p) => p.id == providerId);
      if (pIndex != -1) {
        _providers[pIndex] = _providers[pIndex].copyWith(isSaved: isSaved);
      }
      final sIndex = _searchResults.indexWhere((p) => p.id == providerId);
      if (sIndex != -1) {
        _searchResults[sIndex] =
            _searchResults[sIndex].copyWith(isSaved: isSaved);
      }
    });
  }

  List<ProviderModel> get _displayedSearchProviders {
    final queryLower = _searchQuery.toLowerCase().trim();
    if (queryLower.isEmpty) return [];

    final Map<String, ProviderModel> combined = {};
    for (final p in _searchResults) {
      combined[p.id] = p;
    }
    for (final p in _providers) {
      final bName = p.businessName.toLowerCase();
      final oName = p.ownerName.toLowerCase();
      final desc = p.description.toLowerCase();
      final catName = (p.category?.name ?? '').toLowerCase();
      final hasService = p.services.any((s) =>
          s.name.toLowerCase().contains(queryLower) ||
          s.description.toLowerCase().contains(queryLower));
      if (bName.contains(queryLower) ||
          oName.contains(queryLower) ||
          desc.contains(queryLower) ||
          catName.contains(queryLower) ||
          hasService) {
        combined[p.id] = p;
      }
    }
    final list = combined.values.toList();
    _sortProviders(list);
    return list;
  }

  void _sortProviders(List<ProviderModel> provs) {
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
  }

  void _openLocationPermission() async {
    final perm = await _locationService.checkPermission();
    if (perm == LocationPermissionState.granted) {
      final loc = await Navigator.push<LocationModel>(
        context,
        MaterialPageRoute(
          builder: (_) => const LocationSelectionScreen(transportType: 'any'),
        ),
      );
      if (loc != null && mounted) {
        setState(() => _isLoading = true);
        _currentLocation = loc;
        _locationService.setCurrentLocation(loc);
        final provs = await _providerRepository.getProviders(
          latitude: _currentLocation?.latitude,
          longitude: _currentLocation?.longitude,
        );
        _sortProviders(provs);
        setState(() {
          _providers = provs;
          _isLoading = false;
        });
      }
    } else {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => LocationPermissionScreen(
            onLocationGranted: () async {
              Navigator.pop(context);
              setState(() => _isLoading = true);
              _currentLocation = await _locationService.getCurrentLocation();
              final provs = await _providerRepository.getProviders(
                latitude: _currentLocation?.latitude,
                longitude: _currentLocation?.longitude,
              );
              _sortProviders(provs);
              setState(() {
                _providers = provs;
                _isLoading = false;
              });
            },
            onLocationSkipped: () {
              Navigator.pop(context);
            },
          ),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
            child: CircularProgressIndicator(color: AppColors.deepTeal)),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      body: RefreshIndicator(
        color: AppColors.deepTeal,
        onRefresh: _loadData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(bottom: 100),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero Section
              Container(
                width: double.infinity,
                padding: EdgeInsets.only(
                  top: MediaQuery.of(context).padding.top + 24,
                  left: 24,
                  right: 24,
                  bottom: 24,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text('${_user?['name'] ?? 'Hello'} 👋',
                              style: AppTextStyles.headingMedium),
                        ),
                        const SizedBox(width: 8),
                        GestureDetector(
                          onTap: () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => const CustomerProfileScreen(),
                              ),
                            );
                          },
                          child: CircleAvatar(
                            backgroundColor: AppColors.deepTeal,
                            radius: 20,
                            child: Text(
                                (_user?['name'] != null &&
                                        _user!['name']!.isNotEmpty)
                                    ? _user!['name']![0].toUpperCase()
                                    : 'U',
                                style: AppTextStyles.headingSmall
                                    .copyWith(color: AppColors.surface)),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),

                    // Location
                    GestureDetector(
                      onTap: _openLocationPermission,
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.location_on,
                              size: 16, color: AppColors.textSecondary),
                          const SizedBox(width: 4),
                          Flexible(
                            child: Text(
                              _currentLocation != null
                                  ? (_currentLocation!.locality ??
                                      _currentLocation!.city ??
                                      'Current location')
                                  : (_user?['location'] != null &&
                                          _user!['location']!.isNotEmpty
                                      ? _user!['location']!
                                      : 'Set location'),
                              style: AppTextStyles.bodyMedium
                                  .copyWith(color: AppColors.textSecondary),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          const SizedBox(width: 4),
                          Icon(Icons.keyboard_arrow_down,
                              size: 16, color: AppColors.textSecondary),
                        ],
                      ),
                    ),

                    const SizedBox(height: 24),

                    // Search Bar
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 2),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(32), // Pill shaped
                        border: Border.all(color: AppColors.border),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.deepTeal.withValues(alpha: 0.04),
                            blurRadius: 16,
                            offset: const Offset(0, 8),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.search,
                              color: AppColors.textHint, size: 22),
                          const SizedBox(width: 12),
                          Expanded(
                            child: TextField(
                              controller: _searchController,
                              onChanged: _onSearchChanged,
                              style: AppTextStyles.bodyLarge,
                              decoration: InputDecoration(
                                hintText:
                                    'Search categories or entrepreneurs...',
                                hintStyle: AppTextStyles.bodyMedium
                                    .copyWith(color: AppColors.textHint),
                                border: InputBorder.none,
                                enabledBorder: InputBorder.none,
                                focusedBorder: InputBorder.none,
                                errorBorder: InputBorder.none,
                                fillColor: Colors.transparent,
                                contentPadding:
                                    const EdgeInsets.symmetric(vertical: 16),
                                suffixIcon: _searchQuery.isNotEmpty
                                    ? IconButton(
                                        icon: Icon(Icons.close_rounded,
                                            size: 20,
                                            color: AppColors.mutedText),
                                        onPressed: _clearSearch,
                                      )
                                    : null,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),

              if (_searchQuery.trim().isNotEmpty)
                _buildSearchResultsSection(context)
              else ...[
                // Categories
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24.0),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Explore Categories',
                                style: AppTextStyles.headingMedium),
                          ],
                        ),
                      ),
                      GestureDetector(
                        onTap: () {
                          Navigator.push(
                              context,
                              MaterialPageRoute(
                                  builder: (_) => CategoriesScreen(
                                      currentLocation: _currentLocation)));
                        },
                        child: Padding(
                          padding: const EdgeInsets.only(bottom: 2.0),
                          child: Text('See all',
                              style: AppTextStyles.label.copyWith(
                                  color: AppColors.primary,
                                  fontWeight: FontWeight.w600)),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                SizedBox(
                  height: 110,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    clipBehavior: Clip.none,
                    itemCount: _categories.length,
                    itemBuilder: (context, index) {
                      return Padding(
                        padding: EdgeInsets.only(
                          left: index == 0 ? 24.0 : 0,
                        ),
                        child: CategoryCard(
                          category: _categories[index],
                          onTap: () {
                            final cat = _categories[index];
                            if (cat.name == 'Transport & Emergency' ||
                                cat.name.contains('Transport')) {
                              Navigator.push(
                                  context,
                                  MaterialPageRoute(
                                      builder: (_) =>
                                          TransportTypeSelectionScreen(
                                              currentLocation:
                                                  _currentLocation)));
                            } else {
                              Navigator.push(
                                  context,
                                  MaterialPageRoute(
                                      builder: (_) => CategoryDetailScreen(
                                          category: cat,
                                          currentLocation: _currentLocation)));
                            }
                          },
                        ),
                      );
                    },
                  ),
                ),

                const SizedBox(height: 40),
                _buildGetAroundSection(context),
                const SizedBox(height: 40),

                // Near You
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 24.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Expanded(
                            child: Text('Nearby Services',
                                style: AppTextStyles.headingMedium),
                          ),
                          if (_currentLocation != null)
                            GestureDetector(
                              onTap: () {
                                Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                        builder: (_) => NearbyProvidersScreen(
                                            currentLocation:
                                                _currentLocation!)));
                              },
                              child: Padding(
                                padding: const EdgeInsets.only(bottom: 2.0),
                                child: Text('View map',
                                    style: AppTextStyles.label.copyWith(
                                        color: AppColors.deepTeal,
                                        fontWeight: FontWeight.w600)),
                              ),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                if (_currentLocation == null)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 24.0),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(32),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: Column(
                        children: [
                          Icon(Icons.location_off,
                              color: AppColors.mutedText, size: 48),
                          const SizedBox(height: 16),
                          Text('Turn on location to see nearby services',
                              style: AppTextStyles.bodyMedium,
                              textAlign: TextAlign.center),
                          const SizedBox(height: 24),
                          ElevatedButton(
                            onPressed: () {
                              _locationService.openLocationSettings();
                            },
                            child: const Text('Turn on Location'),
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  ListView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 24.0),
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _providers.take(5).length,
                    itemBuilder: (context, index) {
                      final provider = _providers[index];
                      final cat = provider.category ??
                          _categories
                              .where((c) => c.id == provider.categoryId)
                              .firstOrNull;
                      return ProviderCard(
                          provider: provider,
                          category: cat,
                          onSavedChanged: (isSaved) {
                            _updateProviderSavedStatus(provider.id, isSaved);
                          },
                          onTap: () async {
                            final updatedSaved = await Navigator.push<bool>(
                                context,
                                MaterialPageRoute(
                                    builder: (_) => ProviderProfileScreen(
                                          provider: provider,
                                          category: cat,
                                        )));
                            if (updatedSaved != null &&
                                updatedSaved != provider.isSaved) {
                              _updateProviderSavedStatus(
                                  provider.id, updatedSaved);
                            }
                          });
                    },
                  ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSearchResultsSection(BuildContext context) {
    final queryLower = _searchQuery.toLowerCase().trim();
    final matchingCategories = _categories.where((cat) {
      final name = cat.name.toLowerCase();
      final emoji = cat.emoji.toLowerCase();
      return name.contains(queryLower) || emoji.contains(queryLower);
    }).toList();

    final searchProviders = _displayedSearchProviders;

    if (!_isSearching &&
        matchingCategories.isEmpty &&
        searchProviders.isEmpty) {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 48.0),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.softSurface,
                  shape: BoxShape.circle,
                ),
                child: Icon(Icons.search_off_rounded,
                    size: 48, color: AppColors.mutedText),
              ),
              const SizedBox(height: 16),
              Text('No results found', style: AppTextStyles.headingMedium),
              const SizedBox(height: 8),
              Text(
                'No categories or entrepreneurs match "$_searchQuery".',
                style: AppTextStyles.bodyMedium
                    .copyWith(color: AppColors.secondaryText),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              OutlinedButton(
                onPressed: _clearSearch,
                child: const Text('Clear Search'),
              ),
            ],
          ),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0),
          child: Row(
            children: [
              Text('Search Results', style: AppTextStyles.headingMedium),
              if (_isSearching) ...[
                const SizedBox(width: 12),
                const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: AppColors.deepTeal,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 16),

        // Matching Categories
        if (matchingCategories.isNotEmpty) ...[
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24.0),
            child: Text(
              'Categories (${matchingCategories.length})',
              style: AppTextStyles.headingSmall.copyWith(
                fontSize: 16,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            height: 110,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              clipBehavior: Clip.none,
              itemCount: matchingCategories.length,
              itemBuilder: (context, index) {
                final cat = matchingCategories[index];
                return Padding(
                  padding: EdgeInsets.only(left: index == 0 ? 24.0 : 0),
                  child: CategoryCard(
                    category: cat,
                    onTap: () {
                      if (cat.name == 'Transport & Emergency' ||
                          cat.name.contains('Transport')) {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => TransportTypeSelectionScreen(
                              currentLocation: _currentLocation,
                            ),
                          ),
                        );
                      } else {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => CategoryDetailScreen(
                              category: cat,
                              currentLocation: _currentLocation,
                            ),
                          ),
                        );
                      }
                    },
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 28),
        ],

        // Matching Providers
        if (searchProviders.isNotEmpty) ...[
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24.0),
            child: Text(
              'Entrepreneurs & Services (${searchProviders.length})',
              style: AppTextStyles.headingSmall.copyWith(
                fontSize: 16,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          const SizedBox(height: 16),
          ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 24.0),
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: searchProviders.length,
            itemBuilder: (context, index) {
              final provider = searchProviders[index];
              final cat = provider.category ??
                  _categories
                      .where((c) => c.id == provider.categoryId)
                      .firstOrNull;
              return ProviderCard(
                provider: provider,
                category: cat,
                onSavedChanged: (isSaved) {
                  _updateProviderSavedStatus(provider.id, isSaved);
                },
                onTap: () async {
                  final updatedSaved = await Navigator.push<bool>(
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
                    _updateProviderSavedStatus(provider.id, updatedSaved);
                  }
                },
              );
            },
          ),
        ],
      ],
    );
  }

  Widget _buildGetAroundSection(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Get around', style: AppTextStyles.headingMedium),
              const SizedBox(height: 4),
              Text('Rides and emergency transport near you',
                  style: AppTextStyles.bodyMedium),
            ],
          ),
        ),
        const SizedBox(height: 20),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 24),
          clipBehavior: Clip.none,
          child: Row(
            children: [
              _buildTransportCard(
                context,
                title: 'Auto',
                subtitle: 'Quick rides nearby',
                icon: Icons.electric_rickshaw,
                color: AppColors.warmMarigold,
                onTap: () {
                  if (_currentLocation != null) {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => TransportProvidersScreen(
                                transportType: 'auto',
                                preferredLocation: _currentLocation!)));
                  } else {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => const LocationSelectionScreen(
                                transportType: 'auto')));
                  }
                },
              ),
              const SizedBox(width: 16),
              _buildTransportCard(
                context,
                title: 'Car',
                subtitle: 'Comfortable rides',
                icon: Icons.local_taxi,
                color: AppColors.deepTeal,
                onTap: () {
                  if (_currentLocation != null) {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => TransportProvidersScreen(
                                transportType: 'car',
                                preferredLocation: _currentLocation!)));
                  } else {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => const LocationSelectionScreen(
                                transportType: 'car')));
                  }
                },
              ),
              const SizedBox(width: 16),
              _buildTransportCard(
                context,
                title: 'Ambulance',
                subtitle: 'Emergency transport',
                icon: Icons.emergency,
                color: AppColors.terracotta,
                isEmergency: true,
                onTap: () {
                  if (_currentLocation != null) {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => TransportProvidersScreen(
                                transportType: 'ambulance',
                                isEmergency: true,
                                preferredLocation: _currentLocation!)));
                  } else {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => const LocationSelectionScreen(
                                transportType: 'ambulance',
                                isEmergency: true)));
                  }
                },
              ),
              const SizedBox(width: 16),
              _buildTransportCard(
                context,
                title: 'Bus',
                subtitle: 'Local bus service',
                icon: Icons.directions_bus,
                color: AppColors.warmMarigold,
                onTap: () {
                  if (_currentLocation != null) {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => TransportProvidersScreen(
                                transportType: 'bus',
                                preferredLocation: _currentLocation!)));
                  } else {
                    Navigator.push(
                        context,
                        MaterialPageRoute(
                            builder: (_) => const LocationSelectionScreen(
                                transportType: 'bus')));
                  }
                },
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildTransportCard(
    BuildContext context, {
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
    bool isEmergency = false,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 160,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: isEmergency ? color.withOpacity(0.08) : AppColors.surface,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(
            color: isEmergency ? color.withOpacity(0.3) : AppColors.border,
            width: isEmergency ? 2 : 1,
          ),
          boxShadow: const [
            BoxShadow(
                color: Color(0x05000000), blurRadius: 12, offset: Offset(0, 4)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isEmergency ? color : color.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(icon,
                  color: isEmergency ? AppColors.surface : color, size: 32),
            ),
            const SizedBox(height: 24),
            Text(title,
                style: AppTextStyles.headingSmall.copyWith(
                    color: isEmergency ? color : AppColors.primaryText)),
            const SizedBox(height: 4),
            Text(subtitle,
                style: AppTextStyles.caption.copyWith(
                    color: isEmergency
                        ? color.withOpacity(0.8)
                        : AppColors.secondaryText)),
            const SizedBox(height: 16),
            Text(isEmergency ? 'Request' : 'Ride $title',
                style: AppTextStyles.label.copyWith(
                    color: isEmergency ? color : AppColors.deepTeal,
                    fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}
