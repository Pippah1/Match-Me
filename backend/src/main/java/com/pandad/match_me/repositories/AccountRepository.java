package com.pandad.match_me.repositories;

import com.pandad.match_me.models.Account;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, Long>{
    
}
