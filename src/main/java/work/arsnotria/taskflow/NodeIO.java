package work.arsnotria.taskflow;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;

import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.jsontype.NamedType;

public class NodeIO {
	
	public static RootNode readNode() {
		try(var v = Files.newBufferedReader(Paths.get("data.json"))) {
			JsonMapper mapper = JsonMapper.builder().registerSubtypes(
	                new NamedType(RootNode.class, "Root"),
	                new NamedType(TaskNode.class, "Task"),
	                new NamedType(Node.class, "Node")).build();
			RootNode root = mapper.readValue(v.readAllAsString(), RootNode.class);
			root.reconnect();
			return root;
		} catch (IOException e) {
			e.printStackTrace();
		}
		return null;
	}
	
	public static RootNode writeNode(RootNode root) {
		try(var v = Files.newBufferedWriter(Paths.get("data.json"))) {
			JsonMapper mapper = JsonMapper.builder().registerSubtypes(
	                new NamedType(RootNode.class, "Root"),
	                new NamedType(TaskNode.class, "Task"),
	                new NamedType(Node.class, "Node")).build();
			mapper.writeValue(v, root);
			return root;
		} catch (IOException e) {
			e.printStackTrace();
		}
		return null;
	}


}
