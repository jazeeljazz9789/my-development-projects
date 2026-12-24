import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import 'admin_support_ticket_detail_screen.dart';

class AdminSupportScreen extends StatefulWidget {
  const AdminSupportScreen({super.key});

  @override
  State<AdminSupportScreen> createState() => _AdminSupportScreenState();
}

class _AdminSupportScreenState extends State<AdminSupportScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<dynamic> _tickets = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _tabController.addListener(_handleTabSelection);
    _fetchTickets();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _handleTabSelection() {
    if (_tabController.indexIsChanging) return;
    _fetchTickets();
  }

  Future<void> _fetchTickets() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      String statusQuery = '';
      if (_tabController.index == 0)
        statusQuery = 'NEW';
      else if (_tabController.index == 1)
        statusQuery = 'IN_PROGRESS';
      else if (_tabController.index == 2) statusQuery = 'RESOLVED';

      final response =
          await apiClient.get('/admin/support?status=$statusQuery');

      if (mounted) {
        setState(() {
          _tickets = response ?? [];
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Failed to load tickets: $e';
          _isLoading = false;
        });
      }
    }
  }

  Widget _buildTicketCard(dynamic ticket) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: AppColors.border),
      ),
      color: AppColors.surface,
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) =>
                  AdminSupportTicketDetailScreen(ticketId: ticket['id']),
            ),
          );
          if (result == true) {
            _fetchTickets();
          }
        },
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      ticket['type'],
                      style: AppTextStyles.headingSmall.copyWith(
                        color: ticket['type'] == 'Report a Problem'
                            ? Colors.red
                            : AppColors.deepTeal,
                      ),
                    ),
                  ),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: _getStatusColor(ticket['status']).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      ticket['status'],
                      style: AppTextStyles.label.copyWith(
                        color: _getStatusColor(ticket['status']),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                'User: ${ticket['user']['name']} (${ticket['user']['role']})',
                style: AppTextStyles.bodyMedium,
              ),
              const SizedBox(height: 8),
              Text(
                ticket['message'],
                style: AppTextStyles.bodyMedium
                    .copyWith(color: AppColors.textHint),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 12),
              Text(
                'Created: ${DateTime.parse(ticket['createdAt']).toLocal().toString().split('.')[0]}',
                style: AppTextStyles.label.copyWith(color: AppColors.textHint),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'NEW':
        return Colors.orange;
      case 'IN_PROGRESS':
        return Colors.blue;
      case 'RESOLVED':
        return Colors.green;
      default:
        return AppColors.textHint;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          color: AppColors.surface,
          child: TabBar(
            controller: _tabController,
            labelColor: AppColors.deepTeal,
            unselectedLabelColor: AppColors.textHint,
            indicatorColor: AppColors.deepTeal,
            tabs: const [
              Tab(text: 'New'),
              Tab(text: 'In Progress'),
              Tab(text: 'Resolved'),
            ],
          ),
        ),
        Expanded(
          child: _isLoading
              ? const Center(
                  child: CircularProgressIndicator(color: AppColors.deepTeal))
              : _error != null
                  ? Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(_error!, style: AppTextStyles.bodyLarge),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: _fetchTickets,
                            style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.deepTeal),
                            child: Text('Retry',
                                style: AppTextStyles.button
                                    .copyWith(color: AppColors.surface)),
                          )
                        ],
                      ),
                    )
                  : _tickets.isEmpty
                      ? const Center(child: Text('No support tickets found.'))
                      : RefreshIndicator(
                          onRefresh: _fetchTickets,
                          color: AppColors.deepTeal,
                          child: ListView.builder(
                            padding: const EdgeInsets.only(top: 8, bottom: 24),
                            itemCount: _tickets.length,
                            itemBuilder: (context, index) {
                              return _buildTicketCard(_tickets[index]);
                            },
                          ),
                        ),
        ),
      ],
    );
  }
}
