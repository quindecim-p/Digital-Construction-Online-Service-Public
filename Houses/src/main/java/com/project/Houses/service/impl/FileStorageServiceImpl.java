package com.project.Houses.service.impl;

import com.project.Houses.exception.FileNotFoundException;
import com.project.Houses.service.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.Objects;
import java.util.UUID;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    private final Path fileStorageLocation;

    public FileStorageServiceImpl(@Value("${file.upload-dir}") String uploadDir) {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Не удалось создать директорию для загрузки файлов.", ex);
        }
    }

    @Override
    public String storeFile(MultipartFile file) {
        String originalFileName = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        String fileExtension = "";
        try {
            fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
        } catch (Exception e) {
            // No extension
        }
        String fileName = UUID.randomUUID() + fileExtension;

        try {
            if(fileName.contains("..")) {
                throw new RuntimeException("Имя файла содержит некорректные символы " + fileName);
            }

            Path targetLocation = this.fileStorageLocation.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return fileName;
        } catch (IOException ex) {
            throw new RuntimeException("Не удалось сохранить файл " + fileName, ex);
        }
    }

    @Override
    public void deleteFile(String fileName) {
        try {
            String actualFileName = fileName.startsWith("/uploads/") ? fileName.substring(9) : fileName;
            Path filePath = this.fileStorageLocation.resolve(actualFileName).normalize();
            Files.deleteIfExists(filePath);
        } catch (NoSuchFileException ex) {
            System.err.println("Файл для удаления не найден: " + fileName);
        } catch (IOException ex) {
            throw new RuntimeException("Не удалось удалить файл " + fileName, ex);
        }
    }

    @Override
    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists()) {
                return resource;
            } else {
                throw new FileNotFoundException("Файл не найден " + fileName);
            }
        } catch (MalformedURLException ex) {
            throw new FileNotFoundException("Файл не найден " + fileName, ex);
        }
    }
}