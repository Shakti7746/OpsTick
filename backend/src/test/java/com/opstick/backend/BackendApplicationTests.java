package com.opstick.backend;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@Disabled("Requires running MySQL instance; unit tests run in CI")
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
