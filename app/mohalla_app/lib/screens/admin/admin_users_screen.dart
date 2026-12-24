import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../core/network/api_client.dart';
import 'admin_user_detail_screen.dart';

class AdminUsersScreen extends StatefulWidget {
  const AdminUsersScreen({super.key});

  @override
  State<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends State<AdminUsersScreen> {
  int _selectedTabIndex = 0;
  final List<String> _tabs = ['All', 'Customers', 'Entrepreneurs'];

  bool _isLoading = true;
  List<dynamic> _users = [];
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _loadUsers();
  }

  Future<void> _loadUsers() async {
    setState(() => _isLoading = true);
    try {
      String role = _tabs[_selectedTabIndex];
      String endpoint = '/admin/users?role=$role';
      if (_searchQuery.isNotEmpty) {
        endpoint += '&search=$_searchQuery';
      }

      final response = await apiClient.get(endpoint);
      if (mounted) {
        setState(() {
          _users = response is List ? response : [];
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Failed to load users: $e')));
      }
    }
  }

  void _onSearchChanged(String query) {
    _searchQuery = query;
    _loadUsers();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('Users', style: AppTextStyles.headingMedium),
      ),
      body: Column(
        children: [
          // Search Bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
            child: TextField(
              onSubmitted: _onSearchChanged,
              textInputAction: TextInputAction.search,
              decoration: InputDecoration(
                hintText: 'Search by Name, Phone, Email',
                prefixIcon: Icon(Icons.search_rounded,
                    color: AppColors.mutedText),
                filled: true,
                fillColor: AppColors.surface,
                contentPadding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
          ),
          // Tabs
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: AppColors.border.withOpacity(0.5),
              borderRadius: BorderRadius.circular(100),
            ),
            child: Row(
              children: List.generate(_tabs.length, (index) {
                final isSelected = _selectedTabIndex == index;
                return Expanded(
                  child: GestureDetector(
                    onTap: () {
                      setState(() => _selectedTabIndex = index);
                      _loadUsers();
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        color:
                            isSelected ? AppColors.surface : Colors.transparent,
                        borderRadius: BorderRadius.circular(100),
                        boxShadow: isSelected
                            ? [
                                const BoxShadow(
                                    color: Color(0x0A000000),
                                    blurRadius: 8,
                                    offset: Offset(0, 2))
                              ]
                            : [],
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _tabs[index],
                        style: AppTextStyles.label.copyWith(
                          color: isSelected
                              ? AppColors.primaryText
                              : AppColors.secondaryText,
                          fontWeight:
                              isSelected ? FontWeight.w600 : FontWeight.w500,
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),

          Expanded(
            child: _isLoading
                ? const Center(
                    child: CircularProgressIndicator(color: AppColors.deepTeal))
                : _users.isEmpty
                    ? Center(
                        child: Text('No users found.',
                            style: AppTextStyles.bodyMedium
                                .copyWith(color: AppColors.mutedText)))
                    : ListView.builder(
                        padding: const EdgeInsets.all(24),
                        itemCount: _users.length,
                        itemBuilder: (context, index) {
                          final user = _users[index];
                          return _buildUserCard(user);
                        },
                      ),
          ),
        ],
      ),
    );
  }

  Widget _buildUserCard(Map<String, dynamic> user) {
    final isEntrepreneur = user['role'] == 'entrepreneur';
    final providers = user['providers'] as List<dynamic>? ?? [];
    final firstProvider = providers.isNotEmpty ? providers.first : null;

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => AdminUserDetailScreen(userId: user['id']),
          ),
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: AppColors.border, width: 1),
          boxShadow: const [
            BoxShadow(
                color: Color(0x04000000), blurRadius: 8, offset: Offset(0, 4)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(user['name'] ?? 'Unknown',
                      style: AppTextStyles.headingSmall,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: isEntrepreneur
                        ? AppColors.warmMarigold.withOpacity(0.1)
                        : AppColors.deepTeal.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    isEntrepreneur ? 'Entrepreneur' : 'Customer',
                    style: AppTextStyles.caption.copyWith(
                      color: isEntrepreneur
                          ? AppColors.warmMarigold
                          : AppColors.deepTeal,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Icon(Icons.email_outlined,
                    size: 14, color: AppColors.mutedText),
                const SizedBox(width: 4),
                Expanded(
                  child: Text(user['email'] ?? 'No email',
                      style: AppTextStyles.bodySmall,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Row(
              children: [
                Icon(Icons.phone_outlined,
                    size: 14, color: AppColors.mutedText),
                const SizedBox(width: 4),
                Expanded(
                  child: Text(user['phone'] ?? 'No phone',
                      style: AppTextStyles.bodySmall,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis),
                ),
              ],
            ),
            if (isEntrepreneur && firstProvider != null) ...[
              const SizedBox(height: 12),
              Divider(color: AppColors.border),
              const SizedBox(height: 12),
              Row(
                children: [
                  Icon(Icons.storefront_rounded,
                      size: 14, color: AppColors.mutedText),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                        firstProvider['businessName'] ?? 'Unknown Business',
                        style: AppTextStyles.bodyMedium
                            .copyWith(fontWeight: FontWeight.w500),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis),
                  ),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(
                      color: firstProvider['isVerified'] == true
                          ? AppColors.success.withOpacity(0.1)
                          : AppColors.warning.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      firstProvider['isVerified'] == true
                          ? 'Approved'
                          : 'Pending',
                      style: AppTextStyles.caption.copyWith(
                        color: firstProvider['isVerified'] == true
                            ? AppColors.success
                            : AppColors.warning,
                        fontSize: 10,
                      ),
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 12),
            Text(
              'Joined: ${user['createdAt'] != null ? DateTime.parse(user['createdAt']).toLocal().toString().split(' ')[0] : 'Unknown'}',
              style: AppTextStyles.caption.copyWith(color: AppColors.mutedText),
            ),
          ],
        ),
      ),
    );
  }
}
