package work.arsnotria.taskflow;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class MainController {
	
	@GetMapping("/taskflow")
	private String readForm() {
		return "index";
	}

}
