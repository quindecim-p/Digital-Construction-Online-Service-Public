package com.project.Houses.config;

import com.project.Houses.dto.user.AdminUserDto;
import com.project.Houses.entity.User;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeMap;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ApplicationConfig {

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);

        TypeMap<User, AdminUserDto> typeMap = modelMapper.createTypeMap(User.class, AdminUserDto.class);

        typeMap.addMappings(mapper -> {
            mapper.map(src -> src.getPersonalData().getFirstName(), AdminUserDto::setFirstName);
            mapper.map(src -> src.getPersonalData().getLastName(), AdminUserDto::setLastName);
            mapper.map(src -> src.getPersonalData().getEmail(), AdminUserDto::setEmail);
            mapper.map(src -> src.getPersonalData().getPhoneNumber(), AdminUserDto::setPhoneNumber);
            mapper.map(src -> src.getPersonalData().getCompanyName(), AdminUserDto::setCompanyName);
            mapper.map(src -> src.getPersonalData().getRealtorInfo(), AdminUserDto::setRealtorInfo);
        });

        typeMap.setPostConverter(context -> {
            User source = context.getSource();
            AdminUserDto destination = context.getDestination();

            destination.setAccountNonLocked(!source.isLocked());

            return destination;
        });

        return modelMapper;
    }
}