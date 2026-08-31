package com.shopping.orderservice.client;

import com.shopping.orderservice.dto.ProductDto;
import com.shopping.orderservice.exception.InsufficientStockException;
import com.shopping.orderservice.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProductServiceClient {

    private final RestTemplate restTemplate;

    @Value("${product.service.base-url:http://localhost:8081/api/products}")
    private String productServiceBaseUrl;

    public ProductDto getProductById(Long productId) {
        String url = productServiceBaseUrl + "/" + productId;
        log.info("Calling Product Service: {}", url);
        try {
            return restTemplate.getForObject(url, ProductDto.class);
        } catch (HttpClientErrorException.NotFound ex) {
            log.error("Product not found in Product Service for ID: {}", productId);
            throw new ResourceNotFoundException("Product with ID " + productId + " does not exist in Product Service");
        } catch (RestClientException ex) {
            log.error("Failed to connect to Product Service at {}: {}", url, ex.getMessage());
            throw new RuntimeException("Product Service is currently unreachable. Please ensure Product Service is running on port 8081.");
        }
    }

    public void reduceStock(Long productId, Integer quantity) {
        String url = productServiceBaseUrl + "/" + productId + "/reduce-stock?quantity=" + quantity;
        log.info("Calling Product Service to reduce stock: {}", url);
        try {
            restTemplate.postForObject(url, null, ProductDto.class);
        } catch (HttpClientErrorException.BadRequest ex) {
            log.error("Stock reduction failed for Product ID {}: {}", productId, ex.getMessage());
            throw new InsufficientStockException("Insufficient stock available for Product ID: " + productId);
        } catch (RestClientException ex) {
            log.error("Stock reduction call failed for Product ID {}: {}", productId, ex.getMessage());
            throw new RuntimeException("Failed to update stock in Product Service: " + ex.getMessage());
        }
    }

    public void restoreStock(Long productId, Integer quantity) {
        String url = productServiceBaseUrl + "/" + productId + "/restore-stock?quantity=" + quantity;
        log.info("Calling Product Service to restore stock: {}", url);
        try {
            restTemplate.postForObject(url, null, ProductDto.class);
        } catch (Exception ex) {
            log.error("Failed to restore stock for Product ID {}: {}", productId, ex.getMessage());
        }
    }
}
