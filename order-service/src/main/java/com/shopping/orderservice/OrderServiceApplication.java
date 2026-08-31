package com.shopping.orderservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OrderServiceApplication {

    public static void main(String[] args) {

        SpringApplication.run(OrderServiceApplication.class, args);

        System.out.println("==================================================");
        System.out.println("Order Microservice is running on port 8082");
        System.out.println("Swagger/H2 Console: http://localhost:8082/h2-console");
        System.out.println("API Endpoint: http://localhost:8082/api/orders");
        System.out.println("==================================================");
    }
}