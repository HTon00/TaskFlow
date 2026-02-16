package work.arsnotria.taskflow;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RequestController {
	
	@PostMapping("/taskflow/request")
	public ResponseEntity<Object> a(HttpServletRequest request, @RequestBody RequestJson data) {
		System.out.println(data);
		return ResponseEntity.ok(data.toRequest().response());
	}

}
