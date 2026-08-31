package com.shopping.productservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProductServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProductServiceApplication.class, args);
        System.out.println("==================================================");
        System.out.println("Product Microservice is running on port 8081");
        System.out.println("Swagger/H2 Console: http://localhost:8081/h2-console");
        System.out.println("API Endpoint: http://localhost:8081/api/products");
        System.out.println("==================================================");
    }
}
