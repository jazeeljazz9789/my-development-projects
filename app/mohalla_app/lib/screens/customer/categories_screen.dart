import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/category_model.dart';
import '../../repositories/category_repository.dart';
import '../../core/network/api_client.dart';
import '../transport/transport_type_selection_screen.dart';
import 'category_detail_screen.dart';
import '../../models/location_model.dart';

class CategoriesScreen extends StatefulWidget {
  final LocationModel? currentLocation;
  const CategoriesScreen({super.key, this.currentLocation});

  @override
  State<CategoriesScreen> createState() => _CategoriesScreenState();
}

class _CategoriesScreenState extends State<CategoriesScreen> {
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);
  bool _isLoading = true;
  List<CategoryModel> _categories = [];
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  // Temporary descriptions mapped by category name for UI matching
  final Map<String, String> _descriptions = {
    'Home Repair': 'Plumbing, Electrical, Carpentry...',
    'Tutoring': 'Math, Science, Languages...',
    'Beauty': 'Salon, Makeup, Haircare...',
    'Baking': 'Cakes, Pastries, Custom orders...',
    'Tailoring': 'Stitching, Alterations, Custom fits...',
    'Event Help': 'Decoration, Catering, Photography...',
  };

  // Soft background colors mapping
  final Map<String, Color> _bgColors = {
    'Home Repair': const Color(0xFFE0F2F1), // Soft teal
    'Tutoring': const Color(0xFFFFF3E0), // Soft orange
    'Beauty': const Color(0xFFFFEBEE), // Soft pink
    'Baking': const Color(0xFFFFFDE7), // Soft yellow
    'Tailoring': const Color(0xFFF3E5F5), // Soft purple
    'Event Help': const Color(0xFFFFE0B2), // Soft orange/red
  };

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    try {
      final cats = await _categoryRepository.getCategories();
      if (mounted) {
        setState(() {
          _categories = cats;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to load categories: $e')));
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
        centerTitle: true,
        title: Text('Categories',
            style: AppTextStyles.headingMedium
                .copyWith(color: AppColors.textPrimary)),
        leading: Navigator.canPop(context)
            ? IconButton(
                icon: Icon(Icons.arrow_back_ios_new_rounded,
                    color: AppColors.textPrimary, size: 20),
                onPressed: () => Navigator.pop(context),
              )
            : null,
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : Column(
              children: [
                // Search bar
                Container(
                  margin:
                      const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 2),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(32),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.search,
                          color: AppColors.textHint, size: 20),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: _searchController,
                          onChanged: (val) =>
                              setState(() => _searchQuery = val),
                          style: AppTextStyles.bodyLarge,
                          decoration: InputDecoration(
                            hintText: 'Search categories...',
                            hintStyle: AppTextStyles.bodyMedium
                                .copyWith(color: AppColors.textHint),
                            border: InputBorder.none,
                            enabledBorder: InputBorder.none,
                            focusedBorder: InputBorder.none,
                            errorBorder: InputBorder.none,
                            fillColor: Colors.transparent,
                            contentPadding:
                                const EdgeInsets.symmetric(vertical: 14),
                            suffixIcon: _searchQuery.isNotEmpty
                                ? IconButton(
                                    icon: Icon(Icons.close_rounded,
                                        size: 18, color: AppColors.mutedText),
                                    onPressed: () {
                                      _searchController.clear();
                                      setState(() => _searchQuery = '');
                                    },
                                  )
                                : null,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: Builder(
                    builder: (context) {
                      final q = _searchQuery.toLowerCase().trim();
                      final filtered = _categories.where((cat) {
                        if (q.isEmpty) return true;
                        final desc =
                            _descriptions[cat.name]?.toLowerCase() ?? '';
                        return cat.name.toLowerCase().contains(q) ||
                            cat.emoji.contains(q) ||
                            desc.contains(q);
                      }).toList();

                      if (filtered.isEmpty) {
                        return Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.softSurface,
                                  shape: BoxShape.circle,
                                ),
                                child: Icon(Icons.search_off_rounded,
                                    size: 40, color: AppColors.mutedText),
                              ),
                              const SizedBox(height: 12),
                              Text('No categories found',
                                  style: AppTextStyles.headingSmall),
                              const SizedBox(height: 4),
                              Text('No categories match "$_searchQuery"',
                                  style: AppTextStyles.bodyMedium.copyWith(
                                      color: AppColors.secondaryText)),
                            ],
                          ),
                        );
                      }

                      return ListView.separated(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 20, vertical: 12),
                        itemCount: filtered.length,
                        separatorBuilder: (context, index) =>
                            const SizedBox(height: 16),
                        itemBuilder: (context, index) {
                          final cat = filtered[index];
                          final bgColor =
                              _bgColors[cat.name] ?? AppColors.softSurface;
                          final desc = _descriptions[cat.name] ??
                              'Explore ${cat.name} services';

                          return GestureDetector(
                            onTap: () {
                              if (cat.name == 'Transport & Emergency' ||
                                  cat.name.contains('Transport')) {
                                Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                        builder: (_) =>
                                            TransportTypeSelectionScreen(
                                                currentLocation:
                                                    widget.currentLocation)));
                              } else {
                                Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                        builder: (_) => CategoryDetailScreen(
                                            category: cat,
                                            currentLocation:
                                                widget.currentLocation)));
                              }
                            },
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 16, vertical: 16),
                              decoration: BoxDecoration(
                                color: AppColors.surface,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                    color: AppColors.border, width: 1),
                                boxShadow: const [
                                  BoxShadow(
                                      color: Color(0x05000000),
                                      blurRadius: 8,
                                      offset: Offset(0, 4)),
                                ],
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 56,
                                    height: 56,
                                    decoration: BoxDecoration(
                                      color: bgColor,
                                      shape: BoxShape.circle,
                                    ),
                                    child: Center(
                                      child: Text(cat.emoji,
                                          style: const TextStyle(fontSize: 24)),
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          cat.name,
                                          style: AppTextStyles.headingSmall
                                              .copyWith(
                                                  color: AppColors.textPrimary),
                                        ),
                                        const SizedBox(height: 4),
                                        Text(
                                          desc,
                                          style: AppTextStyles.bodyMedium
                                              .copyWith(
                                                  color:
                                                      AppColors.textSecondary),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ],
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Icon(Icons.arrow_forward_ios_rounded,
                                      color: AppColors.textSecondary, size: 16),
                                ],
                              ),
                            ),
                          );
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
