package com.project.Houses.service.impl;

import com.project.Houses.dto.auth.JwtAuthenticationResponse;
import com.project.Houses.dto.auth.SignInRequest;
import com.project.Houses.dto.auth.SignUpRequest;
import com.project.Houses.dto.auth.VerifyEmailRequest;
import com.project.Houses.entity.PersonalData;
import com.project.Houses.entity.User;
import com.project.Houses.enums.Role;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.EmailService;
import com.project.Houses.service.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceImplTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private EmailService emailService;
    @Mock private ModelMapper modelMapper;

    @InjectMocks
    private AuthenticationServiceImpl authService;

    @Test
    void signup_ShouldSendEmail_WhenRequestIsValid() {
        SignUpRequest request = new SignUpRequest();
        request.setEmail("test@test.com");
        request.setLogin("login");
        request.setPassword("pass");
        request.setPhoneNumber("123");
        request.setRole(Role.ROLE_BUYER);

        when(userRepository.existsByLogin(anyString())).thenReturn(false);
        when(userRepository.existsByPersonalDataEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPass");

        authService.signup(request);

        verify(emailService, times(1)).sendVerificationEmail(eq("test@test.com"), anyString());
    }

    @Test
    void signup_ShouldThrowException_WhenLoginExists() {
        SignUpRequest request = new SignUpRequest();
        request.setLogin("existingUser");

        when(userRepository.existsByLogin("existingUser")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> authService.signup(request));
    }

    @Test
    void verifyEmail_ShouldReturnToken_WhenCodeIsCorrect() {
        SignUpRequest signUpRequest = new SignUpRequest();
        signUpRequest.setEmail("test@test.com");
        signUpRequest.setPassword("pass");

        when(userRepository.existsByLogin(any())).thenReturn(false);
        when(passwordEncoder.encode(any())).thenReturn("encoded");

        final String[] capturedCode = new String[1];
        doAnswer(invocation -> {
            capturedCode[0] = invocation.getArgument(1);
            return null;
        }).when(emailService).sendVerificationEmail(anyString(), anyString());

        authService.signup(signUpRequest);

        User user = new User();
        PersonalData pd = new PersonalData();
        when(modelMapper.map(any(), eq(User.class))).thenReturn(user);
        when(modelMapper.map(any(), eq(PersonalData.class))).thenReturn(pd);
        when(userRepository.save(any(User.class))).thenReturn(user);
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt_token");

        VerifyEmailRequest verifyRequest = new VerifyEmailRequest();
        verifyRequest.setEmail("test@test.com");
        verifyRequest.setCode(capturedCode[0]);

        JwtAuthenticationResponse response = authService.verifyEmail(verifyRequest);

        assertNotNull(response);
        assertEquals("jwt_token", response.getToken());
    }

    @Test
    void signin_ShouldReturnToken_WhenCredentialsAreCorrect() {
        SignInRequest request = new SignInRequest();
        request.setLogin("user");
        request.setPassword("pass");

        User user = new User();
        when(userRepository.findByLogin("user")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("token");

        JwtAuthenticationResponse response = authService.signin(request);

        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        assertEquals("token", response.getToken());
    }

    @Test
    void forgotPassword_ShouldSendEmail_WhenUserExists() {
        User user = new User();
        PersonalData pd = new PersonalData();
        pd.setEmail("test@test.com");
        user.setPersonalData(pd);

        when(userRepository.findByPersonalDataEmail("test@test.com")).thenReturn(Optional.of(user));

        authService.forgotPassword("test@test.com");

        verify(emailService).sendPasswordResetEmail(eq("test@test.com"), anyString());
        verify(userRepository).save(user);
    }

    @Test
    void resetPassword_ShouldUpdatePassword_WhenTokenIsValid() {
        User user = new User();
        user.setTokenExpiryDate(LocalDateTime.now().plusHours(1));

        when(userRepository.findByPasswordResetToken("validToken")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("newPass")).thenReturn("encodedNewPass");

        authService.resetPassword("validToken", "newPass");

        assertEquals("encodedNewPass", user.getPassword());
        assertNull(user.getPasswordResetToken());
        verify(userRepository).save(user);
    }

    @Test
    void removeExpiredRegistrations_ShouldRunWithoutError() {
        assertDoesNotThrow(() -> authService.removeExpiredRegistrations());
    }
}