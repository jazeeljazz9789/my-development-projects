import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import '../../widgets/provider_card.dart';
import 'provider_profile_screen.dart';

class SavedProvidersScreen extends StatefulWidget {
  const SavedProvidersScreen({super.key});

  @override
  State<SavedProvidersScreen> createState() => _SavedProvidersScreenState();
}

class _SavedProvidersScreenState extends State<SavedProvidersScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  List<ProviderModel> _providers = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadSavedProviders();
  }

  Future<void> _loadSavedProviders() async {
    try {
      final providers = await _providerRepository.getSavedProviders();
      // Ensure all fetched saved providers have isSaved set to true locally
      final updatedProviders =
          providers.map((p) => p.copyWith(isSaved: true)).toList();
      if (mounted) {
        setState(() {
          _providers = updatedProviders;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to load saved providers.')),
        );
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
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: AppColors.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text('Saved Providers', style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : _providers.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.favorite_border_rounded,
                          size: 64, color: AppColors.textHint),
                      const SizedBox(height: 16),
                      Text(
                        'No saved providers yet',
                        style: AppTextStyles.headingMedium
                            .copyWith(color: AppColors.textSecondary),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Providers you save will appear here.',
                        style: AppTextStyles.bodyMedium
                            .copyWith(color: AppColors.textHint),
                      ),
                    ],
                  ),
                )
              : ListView.builder(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                  itemCount: _providers.length,
                  itemBuilder: (context, index) {
                    final provider = _providers[index];
                    return ProviderCard(
                      provider: provider,
                      onSavedChanged: (isSaved) {
                        if (!isSaved) {
                          setState(() {
                            _providers.removeWhere((p) => p.id == provider.id);
                          });
                        }
                      },
                      onTap: () async {
                        await Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) =>
                                ProviderProfileScreen(provider: provider),
                          ),
                        );
                        // Reload on return to catch unsaves
                        _loadSavedProviders();
                      },
                    );
                  },
                ),
    );
  }
}
