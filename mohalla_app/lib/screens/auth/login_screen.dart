import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../navigation/app_router.dart';
import '../../services/auth_service.dart';
import '../../core/network/api_client.dart';

class LoginScreen extends StatefulWidget {
  final String initialRole;
  const LoginScreen({super.key, this.initialRole = 'customer'});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();
  final _authService = AuthService(apiClient);
  bool _isLoading = false;
  String _errorMsg = '';
  bool _obscurePassword = true;
  late String _selectedRole;

  @override
  void initState() {
    super.initState();
    _selectedRole = widget.initialRole;
  }

  void _login() async {
    final phone = _phoneController.text.trim();
    final password = _passwordController.text.trim();

    if (phone.isEmpty || password.isEmpty) {
      setState(() => _errorMsg = 'Please enter phone/email and password');
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMsg = '';
    });

    try {
      final response = await _authService.login(phone, password);

      if (mounted) {
        setState(() => _isLoading = false);
        final role = response['user']['role'];

        // Mismatch handling
        if (_selectedRole == 'admin' && role != 'admin') {
          setState(() => _errorMsg = 'Administrator access is required.');
          return;
        }

        if (_selectedRole == 'customer' && role != 'customer') {
          String displayRole =
              role == 'entrepreneur' ? 'Entrepreneur' : 'Admin';
          setState(() => _errorMsg =
              'This account is registered as an $displayRole. Please select $displayRole to continue.');
          return;
        }

        if (_selectedRole == 'entrepreneur' && role != 'entrepreneur') {
          String displayRole = role == 'customer' ? 'Customer' : 'Admin';
          setState(() => _errorMsg =
              'This account is registered as a $displayRole. Please select $displayRole to continue.');
          return;
        }

        final targetRoute = role == 'admin'
            ? AppRouter.adminHome
            : (role == 'entrepreneur'
                ? AppRouter.entrepreneurHome
                : AppRouter.customerHome);
        Navigator.pushNamedAndRemoveUntil(
            context, targetRoute, (route) => false);
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _errorMsg =
              'Login failed: ${e.toString().replaceAll('Exception:', '').trim()}';
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isDesktop = constraints.maxWidth > 800;
            final double contentWidth = isDesktop ? 450 : constraints.maxWidth;

            return Center(
              child: SizedBox(
                width: contentWidth,
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 28.0, vertical: 48.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      const SizedBox(height: 16),
                      // Logo
                      Container(
                        width: 64,
                        height: 64,
                        decoration: BoxDecoration(
                          color: AppColors.warmMarigold.withOpacity(0.15),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.other_houses_rounded,
                          size: 36,
                          color: AppColors.warmMarigold,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Mohalla',
                        style: AppTextStyles.displayLarge.copyWith(
                          color: AppColors.deepTeal,
                          fontSize: 34,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Local Services. Trusted People.',
                        style: AppTextStyles.bodyMedium.copyWith(
                          color: AppColors.textSecondary,
                          fontSize: 14,
                        ),
                      ),
                      const SizedBox(height: 32),

                      // Tabs
                      if (_selectedRole != 'admin')
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                children: [
                                  Padding(
                                    padding: const EdgeInsets.only(bottom: 10),
                                    child: Text(
                                      'Login',
                                      style:
                                          AppTextStyles.headingSmall.copyWith(
                                        color: AppColors.deepTeal,
                                        fontSize: 16,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ),
                                  Container(
                                      height: 2.5,
                                      decoration: BoxDecoration(
                                        color: AppColors.deepTeal,
                                        borderRadius: BorderRadius.circular(2),
                                      )),
                                ],
                              ),
                            ),
                            Expanded(
                              child: GestureDetector(
                                onTap: () => Navigator.pushReplacementNamed(
                                    context, AppRouter.register,
                                    arguments: _selectedRole),
                                child: Column(
                                  children: [
                                    Padding(
                                      padding:
                                          const EdgeInsets.only(bottom: 10),
                                      child: Text(
                                        'Register',
                                        style:
                                            AppTextStyles.headingSmall.copyWith(
                                          color: AppColors.textHint,
                                          fontSize: 16,
                                          fontWeight: FontWeight.w500,
                                        ),
                                      ),
                                    ),
                                    Container(
                                        height: 1, color: AppColors.border),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      const SizedBox(height: 36),

                      if (_errorMsg.isNotEmpty)
                        Container(
                          padding: const EdgeInsets.all(14),
                          margin: const EdgeInsets.only(bottom: 20),
                          decoration: BoxDecoration(
                            color: AppColors.errorBackground,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.error_outline,
                                  color: AppColors.error, size: 20),
                              const SizedBox(width: 10),
                              Expanded(
                                  child: Text(_errorMsg,
                                      style: AppTextStyles.bodySmall
                                          .copyWith(color: AppColors.error))),
                            ],
                          ),
                        ),

                      // Email / Phone Input
                      TextField(
                        controller: _phoneController,
                        style: AppTextStyles.bodyLarge.copyWith(fontSize: 15),
                        decoration: InputDecoration(
                          hintText: 'Email / Phone',
                          prefixIcon: Icon(Icons.person_outline_rounded,
                              color: AppColors.textHint, size: 22),
                          filled: true,
                          fillColor: AppColors.surface,
                          contentPadding: const EdgeInsets.symmetric(
                              horizontal: 20, vertical: 18),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: AppColors.border),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: AppColors.border),
                          ),
                          focusedBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(
                                color: AppColors.deepTeal, width: 1.5),
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Password Input
                      TextField(
                        controller: _passwordController,
                        style: AppTextStyles.bodyLarge.copyWith(fontSize: 15),
                        obscureText: _obscurePassword,
                        decoration: InputDecoration(
                          hintText: 'Password',
                          prefixIcon: Icon(Icons.lock_outline_rounded,
                              color: AppColors.textHint, size: 22),
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscurePassword
                                  ? Icons.visibility_off_outlined
                                  : Icons.visibility_outlined,
                              color: AppColors.textHint,
                              size: 22,
                            ),
                            onPressed: () => setState(
                                () => _obscurePassword = !_obscurePassword),
                          ),
                          filled: true,
                          fillColor: AppColors.surface,
                          contentPadding: const EdgeInsets.symmetric(
                              horizontal: 20, vertical: 18),
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: AppColors.border),
                          ),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(color: AppColors.border),
                          ),
                          focusedBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: BorderSide(
                                color: AppColors.deepTeal, width: 1.5),
                          ),
                        ),
                      ),

                      const SizedBox(height: 8),
                      Align(
                        alignment: Alignment.centerRight,
                        child: TextButton(
                          onPressed: () {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text(
                                    'Password reset is handled by support or an administrator.'),
                              ),
                            );
                          },
                          style: TextButton.styleFrom(
                              padding: EdgeInsets.zero, minimumSize: Size.zero),
                          child: Text(
                            'Forgot password?',
                            style: AppTextStyles.label.copyWith(
                              color: AppColors.deepTeal,
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                        ),
                      ),

                      const SizedBox(height: 28),

                      // Login Button
                      SizedBox(
                        width: double.infinity,
                        height: 54,
                        child: ElevatedButton(
                          onPressed: _isLoading ? null : _login,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.deepTeal,
                            foregroundColor: Colors.white,
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(14)),
                          ),
                          child: _isLoading
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(
                                      color: Colors.white, strokeWidth: 2))
                              : Text('Login',
                                  style: AppTextStyles.button
                                      .copyWith(fontSize: 16)),
                        ),
                      ),
                      const SizedBox(height: 20),
                      const SizedBox(height: 20),

                      if (_selectedRole != 'admin') ...[
                        Text('or',
                            style: AppTextStyles.bodyMedium
                                .copyWith(color: AppColors.textHint)),
                        const SizedBox(height: 20),
                        // Create Account Button
                        SizedBox(
                          width: double.infinity,
                          height: 54,
                          child: OutlinedButton(
                            onPressed: () => Navigator.pushReplacementNamed(
                                context, AppRouter.register,
                                arguments: _selectedRole),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.deepTeal,
                              side: BorderSide(
                                  color: AppColors.border, width: 1.5),
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(14)),
                            ),
                            child: Text('Create Account',
                                style: AppTextStyles.button.copyWith(
                                    color: AppColors.deepTeal, fontSize: 16)),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
