package work.arsnotria.taskflow.request;

import java.nio.file.Paths;

import work.arsnotria.taskflow.Node;
import work.arsnotria.taskflow.NodeIO;
import work.arsnotria.taskflow.RootNode;
import work.arsnotria.taskflow.TaskNode;

public class RootGetRequest extends BaseRequest{

	public Object response() {
		RootNode root;
		if(!Paths.get("data.json").toFile().exists()) {
			root = new RootNode();
			root.addChild(new Node("A System", new Node("class1", new TaskNode("Task1"), new TaskNode("Task2"))));
			root.addChild(new Node("B System", new TaskNode("Task1"), new TaskNode("Task2")));
			root.printTree();
			NodeIO.writeNode(root);
		} else {
			root = NodeIO.readNode();
		}
		root.stream().filter(t->!t.isRoot()).forEach(t->System.out.println(t.getParent().getTitle() +"->"+ t.getTitle()));
		return root;
	}
	
}
