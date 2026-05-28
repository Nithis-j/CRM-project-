package com.banking.controller;

import com.banking.entity.Transaction;
import com.banking.entity.User;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;
import com.banking.service.TransactionService;
import lombok.Data;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionController(TransactionService transactionService, TransactionRepository transactionRepository, UserRepository userRepository) {
        this.transactionService = transactionService;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/{accountId}")
    public ResponseEntity<List<Transaction>> getTransactions(@PathVariable Long accountId) {
        return ResponseEntity.ok(transactionRepository.findBySourceAccountIdOrTargetAccountIdOrderByTimestampDesc(accountId, accountId));
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@RequestBody TransactionRequest request) {
        try {
            return ResponseEntity.ok(transactionService.deposit(request.getAccountId(), request.getAmount()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@RequestBody TransactionRequest request) {
        try {
            return ResponseEntity.ok(transactionService.withdraw(request.getAccountId(), request.getAmount()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@RequestBody TransferRequest request) {
        try {
            return ResponseEntity.ok(transactionService.transfer(request.getFromAccountId(), request.getToAccountNumber(), request.getAmount()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @Data
    public static class TransactionRequest {
        private Long accountId;
        private BigDecimal amount;
    }

    @Data
    public static class TransferRequest {
        private Long fromAccountId;
        private String toAccountNumber;
        private BigDecimal amount;
    }
}
